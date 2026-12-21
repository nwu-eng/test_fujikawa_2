// 公開先が「https://example.github.io/リポジトリ名/」のように途中にフォルダ名が付く場合（GitHub Pages など）の対応。
// astro.config.mjs の base（環境変数 ASTRO_BASE）が設定されているときだけ、サイト内リンクの先頭に付けます。
// 設定がなければ何も変わりません（手元の npm run dev や、独自ドメイン公開のとき）。
export const BASE: string = ((import.meta.env.BASE_URL as string | undefined) ?? "/").replace(/\/$/, "");

/** "/posts/1/" → base 付き。外部URL（https://…）や // で始まるものはそのまま */
export const withBase = (path: string): string =>
  BASE && path.startsWith("/") && !path.startsWith("//") ? BASE + path : path;

/** 現在のパスから base を除く（メニューの「現在のページ」判定用） */
export const stripBase = (path: string): string => (BASE && path.startsWith(BASE) ? path.slice(BASE.length) || "/" : path);

/** HTML本文の中のサイト内リンク（href="/…" src="/…"）に base を付ける */
export const rebaseHtml = (html: string): string =>
  BASE && html ? html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${BASE}/`) : html;
