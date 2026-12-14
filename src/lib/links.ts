// 旧サイト(WordPress)の固定ページへのリンクを、新サイトに同じページがあれば新サイト内のリンクに切り替える。
// 例: https://eng.nara-wu.ac.jp/tscp/ → /tscp/（src/seed/pages/tscp.html があるとき）
const OLD = /^https?:\/\/eng\.nara-wu\.ac\.jp\/([^/?#]+)\/?$/;
const STATIC_SLUGS = ["staff", "cooperation", "map-floorplan", "search"]; // 専用の .astro ページがあるもの

export function localizeHref(href: string, slugs: string[]): string {
  const m = OLD.exec(href);
  if (!m) return href;
  const slug = decodeURIComponent(m[1]);
  return slugs.includes(slug) || STATIC_SLUGS.includes(slug) ? `/${slug}/` : href;
}
