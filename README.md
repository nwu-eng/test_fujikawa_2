# 奈良女子大学 工学部サイト（Astro + microCMS）

WordPress サイトを Astro（静的書き出し）＋ microCMS に置き換えたものです。

## 使い方
```bash
npm install
cp .env.example .env   # 未設定でも src/seed のデータで表示できます
npm run dev            # http://localhost:4321
npm run build          # dist/ に静的ファイルを出力
```

## ページ構成
| URL | ファイル | データ |
|---|---|---|
| `/`, `/page/2/` … | `pages/index.astro`, `pages/page/[page].astro` | `contents`（50件/ページ） |
| `/posts/{id}/` | `pages/posts/[id].astro` | `contents` |
| `/staff/` | `pages/staff.astro` | `staff` |
| `/about-nwu-eng/` `/curriculum-4areas/` `/curriculum/` `/graduate/` | `pages/[slug].astro` | `pages`（コンテンツID＝スラッグ） |
| `/search/` | `pages/search.astro` | ビルド時生成の `search.json` を絞り込み |

## microCMS の API
- `contents`（リスト）: title, publishedAt, category(セレクト), thumbnail(画像)または thumbnailUrl(テキスト), legacyUrl(テキスト・任意), wide(真偽値・任意)
  本文は2つ: `body`（**リッチエディタ**・見たまま編集。新しい記事はこちらに書く）と `content`（**テキストエリア**・旧サイトから移した記事のHTML）。`body` があれば優先して表示します
- `pages`（リスト）: title, tab, description（テキスト）, content（**テキストエリア**、HTMLをそのまま貼る）。コンテンツIDにスラッグを指定
- `staff`（リスト）: group(セレクト: biomed/info/env/material/guest/guest-sony/tokunin), role, name, nameEn, fields(テキストエリア・1行1件), photo(画像) または photoUrl(テキスト), links(テキストエリア・`ラベル｜URL` を1行ずつ), order(数値)
- `tags`（リスト・任意）: name

`pages` / `staff` / `tags` が無い・取得失敗のときは `src/seed` のデータで代替し、ターミナルに警告を出します。`contents` の失敗だけはビルドエラーにします。
初期データの投入: 書き込み権限のAPIキーで `npm run seed`（`-- --dry` で確認のみ。staff は再実行すると重複します）。

## 記事（投稿）の移行
- 同梱の `src/seed/posts.json` は旧トップページ（1ページ目）から取り込んだ49件（タイトル・カテゴリ・日付・サムネイル・元記事URL。本文なし。非公開は除外）です。
- 本文まで移すには、ネットワークに繋がる環境で `npm run migrate:posts` を実行します（WordPress REST API から全ページ取得し、`posts.json` を本文つきで更新）。
- microCMS にも入れる場合は `npm run migrate:posts -- --push`（コンテンツID＝WordPressの記事ID。再実行しても重複しません。先に `--dry` で確認できます）。
  `contents` に `category`（セレクト）・`thumbnailUrl`・`legacyUrl`（テキスト）を追加しておいてください。

## GitHub Pages で公開する（テスト公開）
`.github/workflows/deploy.yml` が、main への push のたびにビルドして公開します。公開先は `https://<組織名>.github.io/<リポジトリ名>/`。
1. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする。
2. **Settings → Secrets and variables → Actions → New repository secret** に `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY`（読み取り用キー）を登録する。無ければ手元データ（src/seed）で表示。
3. main に push する（または **Actions** タブ → Deploy to GitHub Pages → **Run workflow**）。
- テスト公開中は `<meta name="robots" content="noindex">` を付けて検索エンジンに載せません（deploy.yml の `PUBLIC_NOINDEX`）。
- 公開先がフォルダ名付きのアドレスでも動くよう、サイト内リンクは `src/lib/base.ts` の `withBase()` を通しています。独自ドメインで直下に置くときは `ASTRO_BASE` を設定しなければ従来どおりです。
- microCMS を更新しても自動では再公開されません。**Actions → Run workflow** で再ビルドします（自動化は Webhook で可能）。

## 見た目の調整
- フォント: `src/styles/base.css` 冒頭の `--font-sans`（Google Fonts の読み込みは `src/layouts/BaseLayout.astro`）。文字の間隔は `--tracking`。
- 色: 同じ場所の `--tab`（左上の縦タブ）、`--green`、`--btn`。
- カードの幅広表示: `src/seed/posts.json` の記事に `"wide": true` を付けます（microCMS を使う場合は `wide`（真偽値）フィールド）。

## 編集の入口
- 左メニュー: `src/data/nav.ts`（移行済みページ以外は旧サイトURLのまま）
- スタッフのグループ名・色: `src/data/staff-groups.ts`
- 取得処理: `src/lib/cms.ts`
- WordPress ブロックの見た目: `src/styles/wp-content.css`（元テーマのCSSが無いため近似です）
