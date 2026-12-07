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
- `contents`（リスト・既存）: title, content, publishedAt, category(セレクト), thumbnail(画像), legacyUrl(テキスト・任意)
- `pages`（リスト）: title, tab, description（テキスト）, content（**テキストエリア**、HTMLをそのまま貼る）。コンテンツIDにスラッグを指定
- `staff`（リスト）: group(セレクト: biomed/info/env/material/guest/guest-sony/tokunin), role, name, nameEn, fields(テキストエリア・1行1件), photo(画像) または photoUrl(テキスト), links(テキストエリア・`ラベル｜URL` を1行ずつ), order(数値)
- `tags`（リスト・任意）: name

`pages` / `staff` / `tags` が無い・取得失敗のときは `src/seed` のデータで代替し、ターミナルに警告を出します。`contents` の失敗だけはビルドエラーにします。
初期データの投入: 書き込み権限のAPIキーで `npm run seed`（`-- --dry` で確認のみ。staff は再実行すると重複します）。

## 編集の入口
- 左メニュー: `src/data/nav.ts`（移行済みページ以外は旧サイトURLのまま）
- スタッフのグループ名・色: `src/data/staff-groups.ts`
- 取得処理: `src/lib/cms.ts`
- WordPress ブロックの見た目: `src/styles/wp-content.css`（元テーマのCSSが無いため近似です）
