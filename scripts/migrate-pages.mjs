// WordPress の「固定ページ」を新サイトに取り込みます（本文HTMLを src/seed/pages/ に保存）。
//
//   npm run migrate:pages                         … 旧サイトにリンクしているページ（下の DEFAULT_SLUGS）を取り込む
//   npm run migrate:pages -- --only=tscp,english-info   … 指定したスラッグだけ取り込む
//   npm run migrate:pages -- --dry                … 保存せず、何が取り込まれるかだけ表示
//   npm run migrate:pages -- --force              … すでに取り込み済み・手作りのページも上書きする
//
// 取り込んだページは自動で新サイトのページになり、左メニュー等の旧サイトへのリンクも
// 新サイト内のリンク（/スラッグ/）に切り替わります。
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
const base = (arg("base")?.split("=")[1] ?? "https://eng.nara-wu.ac.jp").replace(/\/$/, "");
const dry = Boolean(arg("dry"));
const force = Boolean(arg("force"));

// いま旧サイトにリンクしているページ。お問い合わせ(contact-form)はフォームなので対象外です。
const DEFAULT_SLUGS = [
  "ws-multipurpose", "seikatsukenkou", "facility-solid-state-nmr", "facility-climatoron",
  "admission-3-q", "transfer-admission", "english-info", "tscp",
];
// すでに専用の .astro ページがあるものは取り込まない
const SKIP = new Set(["staff", "search", "page", "posts", "cooperation", "map-floorplan", "contact-form"]);
const only = arg("only")?.split("=")[1]?.split(",").map((s) => s.trim()).filter(Boolean);
const wanted = new Set(only ?? DEFAULT_SLUGS);

const decode = (s) =>
  String(s ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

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

async function fetchPages() {
  const rows = [];
  for (let page = 1; ; page++) {
    const url = `${base}/wp-json/wp/v2/pages?per_page=100&page=${page}&_fields=id,slug,link,title,excerpt,content`;
    const res = await fetch(url);
    if (res.status === 400 && page > 1) break;
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} ← ${url}（REST API が無効、またはブロックされている可能性があります）`);
    rows.push(...(await res.json()));
    if (page >= Number(res.headers.get("x-wp-totalpages") ?? 1)) break;
  }
  return rows;
}

try {
  const metaPath = resolve(root, "src/seed/pages.json");
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  const have = new Set(meta.map((m) => m.slug));
  const all = await fetchPages();
  console.log(`旧サイトの固定ページ: ${all.length} 件を取得`);

  const picked = all.filter((p) => wanted.has(p.slug) && !SKIP.has(p.slug));
  const missing = [...wanted].filter((s) => !all.some((p) => p.slug === s));
  if (missing.length) console.log(`見つからなかったスラッグ: ${missing.join(", ")}`);

  let done = 0;
  for (const p of picked) {
    const htmlPath = resolve(root, `src/seed/pages/${p.slug}.html`);
    if (!force && (have.has(p.slug) || existsSync(htmlPath))) { console.log(`  skip  ${p.slug}（取り込み済み。上書きは --force）`); continue; }
    const title = decode(p.title?.rendered);
    const entry = { slug: p.slug, title, tab: title.length > 24 ? title.slice(0, 24) : title, description: (decode(p.excerpt?.rendered) || title).slice(0, 120) };
    console.log(`  ${dry ? "[dry] " : ""}OK    /${p.slug}/  ${title}`);
    if (!dry) {
      writeFileSync(htmlPath, cleanHtml(p.content?.rendered) + "\n");
      const i = meta.findIndex((m) => m.slug === p.slug);
      if (i >= 0) meta[i] = { ...meta[i], ...entry, tab: meta[i].tab }; else meta.push(entry);
    }
    done++;
  }
  if (!dry && done) writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");
  console.log(`${dry ? "（dry）" : ""}取り込み: ${done} ページ`);
} catch (e) {
  console.error(`エラー: ${e instanceof Error ? e.message : e}`);
  if (e?.cause) console.error(`原因: ${e.cause.code ?? e.cause}`);
  process.exit(1);
}
