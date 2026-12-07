/**
 * データ取得レイヤー（microCMS）。ページ側はこのファイルの関数だけを使います。
 * CMS を替えるときは、このファイルだけ書き換えれば済みます。
 *
 *  API         形式      状態
 *  contents    リスト    記事（既存。migrate.mjs で WordPress から投入済みのもの）
 *  pages       リスト    固定ページ本文(HTML)。コンテンツID = スラッグ（例: graduate）
 *  staff       リスト    スタッフ一覧
 *  tags        リスト    右サイドバーのキーワード（任意）
 *
 * 環境変数が無い場合、または pages / staff / tags が未作成の場合は src/seed のデータで代替し、
 * ターミナルに警告を出します。contents の取得失敗だけは、古いデータを公開しないようエラーにします。
 */
import { cmsEnabled, getClient } from "./microcms";
import { assetUrl, rewriteAssets } from "./assets";
import { seedPosts, seedPageMeta, seedPageHtml, seedStaff, seedSidebar } from "./seed";
import { STAFF_GROUPS } from "../data/staff-groups";
import type { Page, Post, Sidebar, SideLink, StaffGroup, StaffMember } from "./types";

export type { Page, Post, Sidebar, SideLink, StaffGroup, StaffMember } from "./types";

export const ENDPOINT = { posts: "contents", pages: "pages", staff: "staff", tags: "tags" } as const;

// ---------- 共通ヘルパー ----------
const cache = new Map<string, { at: number; value: Promise<unknown> }>();
/** 1回のビルド中は同じ取得を使い回す（開発サーバーでは5秒だけ） */
function memo<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const ttl = import.meta.env.DEV ? 5000 : Infinity;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as Promise<T>;
  const value = fn();
  cache.set(key, { at: Date.now(), value });
  return value;
}

/** microCMS のリストAPIを100件ずつ全件取得 */
async function getAll(endpoint: string, queries: any = {}): Promise<any[]> {
  const client = getClient();
  const out: any[] = [];
  let offset = 0;
  for (;;) {
    const r: any = await client.get({ endpoint, queries: { ...queries, limit: 100, offset } });
    out.push(...r.contents);
    offset += r.contents.length;
    if (r.contents.length === 0 || offset >= r.totalCount) break;
  }
  return out;
}

/** 取得に失敗（API未作成・空など）したらシードに切り替える */
async function withFallback<T>(label: string, run: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!cmsEnabled) return fallback();
  try {
    return await run();
  } catch (e) {
    console.warn(`[cms] "${label}" を microCMS から取得できないため src/seed のデータを使います: ${e instanceof Error ? e.message : e}`);
    return fallback();
  }
}

const lines = (v: unknown): string[] =>
  (Array.isArray(v) ? v.map(String) : String(v ?? "").split(/\r?\n/)).map((s) => s.trim()).filter(Boolean);
const pickUrl = (v: any): string => (typeof v === "string" ? v : (v?.url ?? ""));

/** "2026-10-26T..." → "2026-10-26"（日本時間） */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

/** microCMS の画像のときだけサイズ指定(imgix)を付ける。WordPress の画像はそのまま */
export function imgSrc(url: string | undefined | null, w = 500, h = 257): string | undefined {
  if (!url) return undefined;
  return url.includes("images.microcms-assets.io") ? `${url}?w=${w}&h=${h}&fit=crop` : url;
}

// ---------- 記事 ----------
function normalizePost(raw: any): Post {
  const c = Array.isArray(raw.category) ? raw.category[0] : raw.category; // select は配列で返る
  const thumb = pickUrl(raw.thumbnail) || raw.thumbnailUrl || "";
  return {
    id: String(raw.id),
    title: raw.title,
    category: (typeof c === "string" ? c : c?.name) || "新着情報",
    publishedAt: raw.publishedAt ?? raw.createdAt,
    thumbnail: thumb ? { url: assetUrl(thumb) } : null,
    content: rewriteAssets(raw.content ?? ""),
    wide: raw.wide === true,
    legacyUrl: raw.legacyUrl || undefined,
  };
}
const fixPostAssets = (p: Post): Post => ({
  ...p,
  thumbnail: p.thumbnail ? { url: assetUrl(p.thumbnail.url) } : p.thumbnail,
  content: p.content ? rewriteAssets(p.content) : p.content,
});
const byDateDesc = (a: Post, b: Post) => b.publishedAt.localeCompare(a.publishedAt);

/** 記事一覧（新しい順・全件） */
export function getPosts(): Promise<Post[]> {
  return memo("posts", async () => {
    if (!cmsEnabled) return seedPosts.map(fixPostAssets).sort(byDateDesc);
    return (await getAll(ENDPOINT.posts, { orders: "-publishedAt" })).map(normalizePost).sort(byDateDesc);
  });
}

// ---------- 固定ページ ----------
/** 生成するページのスラッグ（CMS のID と seed の和集合） */
export function getPageSlugs(): Promise<string[]> {
  return memo("page-slugs", async () => {
    const ids = await withFallback<string[]>(
      "pages(一覧)",
      async () => (await getAll(ENDPOINT.pages, { fields: "id" })).map((r) => String(r.id)),
      () => [],
    );
    return [...new Set([...seedPageMeta.map((p) => p.slug), ...ids])];
  });
}

export async function getPage(slug: string): Promise<Page | undefined> {
  const seed = seedPageMeta.find((p) => p.slug === slug);
  const fromSeed = (): Page | undefined =>
    seed ? { ...seed, content: rewriteAssets(seedPageHtml(slug)) } : undefined;
  return withFallback<Page | undefined>(
    `pages/${slug}`,
    async () => {
      const r: any = await getClient().get({ endpoint: ENDPOINT.pages, contentId: slug });
      return {
        slug,
        title: r.title,
        tab: r.tab || r.title,
        description: r.description ?? "",
        content: rewriteAssets(r.content ?? ""),
      };
    },
    fromSeed,
  );
}

// ---------- スタッフ ----------
function normalizeStaff(raw: any): StaffMember {
  const g = Array.isArray(raw.group) ? raw.group[0] : raw.group;
  return {
    group: String(g ?? ""),
    role: raw.role ?? "",
    name: raw.name,
    nameEn: raw.nameEn ?? "",
    fields: lines(raw.fields),
    photoUrl: assetUrl(pickUrl(raw.photo) || raw.photoUrl || ""),
    // 「ラベル｜URL」を1行ずつ
    links: lines(raw.links).flatMap((l) => {
      const [label, ...rest] = l.split("｜");
      const url = rest.join("｜").trim();
      return url ? [{ label: label.trim(), url }] : [];
    }),
  };
}

function toGroups(members: StaffMember[]): StaffGroup[] {
  const known = STAFF_GROUPS.map((g) => ({ ...g, members: members.filter((m) => m.group === g.key) }));
  const knownKeys = new Set<string>(STAFF_GROUPS.map((g) => g.key));
  const extra = [...new Set(members.filter((m) => !knownKeys.has(m.group)).map((m) => m.group))].map((key) => ({
    key,
    label: key || "その他",
    color: "#333333",
    members: members.filter((m) => m.group === key),
  }));
  return [...known, ...extra].filter((g) => g.members.length > 0);
}

export function getStaffGroups(): Promise<StaffGroup[]> {
  return memo("staff", () =>
    withFallback(
      ENDPOINT.staff,
      async () => {
        const rows = await getAll(ENDPOINT.staff, { orders: "order" });
        if (rows.length === 0) throw new Error("エントリーがありません");
        return toGroups(rows.map(normalizeStaff));
      },
      () => toGroups(seedStaff.map((m) => ({ ...m, photoUrl: assetUrl(m.photoUrl) }))),
    ),
  );
}

// ---------- 右サイドバー ----------
export function getSidebar(): Promise<Sidebar> {
  return memo("sidebar", async () => {
    const posts = await getPosts();
    const toLink = (p: Post): SideLink => ({ title: p.title, url: `/posts/${p.id}/`, date: formatDate(p.publishedAt) });
    const latest = posts.slice(0, 5).map(toLink);
    const admission: SideLink[] = cmsEnabled
      ? posts.filter((p) => p.category.includes("入試関連")).slice(0, 5).map(toLink)
      : seedSidebar.admission; // 未接続時は元サイトの表示をそのまま再現
    const tags = await withFallback<string[]>(
      ENDPOINT.tags,
      async () => (await getAll(ENDPOINT.tags)).map((t) => String(t.name)),
      () => seedSidebar.tags,
    );
    return { latest, admission, tags };
  });
}

// ---------- 一覧のページ送り ----------
export const PAGE_SIZE = 20; // 1ページの記事数。増やすとページ数が減ります
export function paginate(posts: Post[], page: number) {
  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  return { items: posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), page, totalPages };
}
