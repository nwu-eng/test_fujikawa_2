// WordPress の「投稿」を、本文・カテゴリ・サムネイル・日付つきで取り込みます（公開済みの記事のみ）。
//
//   npm run migrate:posts                   … 全件取得して src/seed/posts.json に保存（CMS なしでもサイトに反映）
//   npm run migrate:posts -- --push         … 保存に加えて microCMS の contents に投入（コンテンツID＝WordPressの記事ID、再実行しても重複しない）
//   npm run migrate:posts -- --push --dry   … 投入せず件数だけ確認
//   npm run migrate:posts -- --base=https://eng.nara-wu.ac.jp   … 取得元の変更
//
// --push には .env の MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY（書き込み権限）が必要です。
// microCMS の contents に次のフィールドを用意してください:
//   category(セレクト: 新着情報/メディア掲載/学会参加報告/企業連携/イベント情報/入試関連情報/特集),
//   thumbnailUrl(テキスト), legacyUrl(テキスト)  ※ title, content, publishedAt は既存のものを使用
import { writeFileSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (name) => process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
const base = (arg("base")?.split("=")[1] ?? "https://eng.nara-wu.ac.jp").replace(/\/$/, "");
const push = Boolean(arg("push"));
const dry = Boolean(arg("dry"));
const out = resolve(dirname(fileURLToPath(import.meta.url)), "../src/seed/posts.json");

// トップページのカード左上のラベル。元サイトの表示から読み取った優先順位（上が優先）。
// 判定は WordPress のカテゴリ「スラッグ」または「ID」で行います。
const LABEL_RULES = [
  ["特集", ["3column"]],
  ["入試関連情報", ["release"]],
  ["企業連携", [23]],
  ["イベント情報", [303]],
  ["学会参加報告", [362]],
  ["メディア掲載", [304]],
  ["新着情報", ["0news"]],
];
const DEFAULT_LABEL = "新着情報";
function pickLabel(cats) {
  for (const [label, keys] of LABEL_RULES) if (cats.some((c) => keys.includes(c.slug) || keys.includes(c.id))) return label;
  return DEFAULT_LABEL;
}

const decode = (s) =>
  String(s ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ")
    .trim();

/** 本文HTMLの軽量クリーニング（レイアウト用の属性・コメント・スクリプトを除く） */
function cleanHtml(html) {
  return String(html ?? "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(/\s(srcset|sizes|decoding|fetchpriority|loading)="[^"]*"/gi, "")
    .replace(/\sdata-[\w-]+="[^"]*"/gi, "")
    .replace(/\sclass="([^"]*)"/gi, (_, c) => {
      const keep = c.split(/\s+/).filter((x) => x && !/^(wp-image-\d+|wp-container-.*|.*-is-layout-.*|is-layout-.*|wp-embed-responsive)$/.test(x));
      return keep.length ? ` class="${keep.join(" ")}"` : "";
    })
    .replace(/<img\b(?![^>]*\sloading=)/gi, '<img loading="lazy"')
    .replace(/<p>\s*(&nbsp;)?\s*<\/p>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function fetchAll() {
  const posts = [];
  for (let page = 1; ; page++) {
    const url = `${base}/wp-json/wp/v2/posts?per_page=100&page=${page}&orderby=date&order=desc&_embed=wp:featuredmedia,wp:term`;
    const res = await fetch(url);
    if (res.status === 400 && page > 1) break; // 最終ページの次
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} ← ${url}（REST API が無効、またはブロックされている可能性があります）`);
    const rows = await res.json();
    posts.push(...rows);
    const totalPages = Number(res.headers.get("x-wp-totalpages") ?? 1);
    console.log(`取得 ${page}/${totalPages} ページ（累計 ${posts.length} 件）`);
    if (page >= totalPages) break;
  }
  return posts;
}

function toPost(w) {
  const terms = (w._embedded?.["wp:term"] ?? []).flat().filter((t) => t.taxonomy === "category");
  const media = w._embedded?.["wp:featuredmedia"]?.[0];
  const sizes = media?.media_details?.sizes ?? {};
  const thumb = sizes.medium?.source_url ?? sizes.large?.source_url ?? media?.source_url ?? "";
  // date_gmt は UTC、無ければ date（サイト時刻＝日本時間）
  const publishedAt = w.date_gmt ? `${w.date_gmt}Z` : `${w.date}+09:00`;
  const p = {
    id: String(w.id),
    title: decode(w.title?.rendered),
    category: pickLabel(terms),
    publishedAt: new Date(publishedAt).toISOString().replace(/\.\d+Z$/, "Z"),
    legacyUrl: w.link,
    content: cleanHtml(w.content?.rendered),
  };
  if (thumb) p.thumbnail = { url: thumb };
  return p;
}

async function pushToMicroCMS(posts) {
  const domain = process.env.MICROCMS_SERVICE_DOMAIN, key = process.env.MICROCMS_API_KEY;
  if (!dry && (!domain || !key)) throw new Error("--push には .env の MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY が必要です");
  let ok = 0;
  for (const p of posts) {
    if (dry) { console.log(`[dry] contents/${p.id} ${p.title}`); continue; }
    const body = {
      title: p.title, content: p.content, publishedAt: p.publishedAt,
      category: [p.category], thumbnailUrl: p.thumbnail?.url ?? "", legacyUrl: p.legacyUrl,
    };
    // コンテンツIDを指定して作成（PUT）。すでに同じIDがあれば更新（PATCH）に切り替える。再実行しても重複しない
    const headers = { "X-MICROCMS-API-KEY": key, "Content-Type": "application/json" };
    const url = `https://${domain}.microcms.io/api/v1/contents/${p.id}`;
    const send = async (method) => {
      for (let attempt = 0; ; attempt++) {
        const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
        if (res.status === 429 && attempt < 5) { await new Promise((r) => setTimeout(r, 2000 * (attempt + 1))); continue; } // 回数制限のときは待って再試行
        return res;
      }
    };
    let res = await send("PUT");
    if (!res.ok) {
      const text = await res.text();
      if (res.status === 400 && /already exists/i.test(text)) res = await send("PATCH");
      else throw new Error(`PUT contents/${p.id} → ${res.status} ${text}`);
    }
    if (!res.ok) throw new Error(`PATCH contents/${p.id} → ${res.status} ${await res.text()}`);
    ok++;
    if (ok % 10 === 0) console.log(`microCMS 投入 ${ok}/${posts.length}`);
  }
  console.log(`microCMS: ${dry ? 0 : ok} 件投入`);
}

try {
  // 既存の posts.json にある表示設定（wide: 幅広カード）は引き継ぐ
  let prev = {};
  try { prev = Object.fromEntries(JSON.parse(readFileSync(out, "utf8")).map((p) => [p.id, p])); } catch {}
  const posts = (await fetchAll()).map(toPost).map((p) => (prev[p.id]?.wide ? { ...p, wide: true } : p)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const counts = posts.reduce((m, p) => ((m[p.category] = (m[p.category] ?? 0) + 1), m), {});
  console.log(`変換: ${posts.length} 件`, counts);
  if (!dry) { writeFileSync(out, JSON.stringify(posts, null, 2)); console.log(`保存: ${out}`); }
  if (push) await pushToMicroCMS(posts);
} catch (e) {
  console.error(`エラー: ${e instanceof Error ? e.message : e}`);
  if (e?.cause) console.error(`原因: ${e.cause.code ?? e.cause}`);
  process.exit(1);
}
