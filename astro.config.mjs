// @ts-check
import { defineConfig } from "astro/config";

// 静的サイト(SSG)として書き出します。URL は WordPress と同じ /staff/ /graduate/ のようなディレクトリ形式です。
// GitHub Pages など「https://〇〇.github.io/リポジトリ名/」で公開するときは、環境変数 ASTRO_SITE / ASTRO_BASE を設定します
// （.github/workflows/deploy.yml が自動で設定）。未設定なら従来どおり（サイトの直下）です。
export default defineConfig({
  output: "static",
  site: process.env.ASTRO_SITE || undefined,
  base: process.env.ASTRO_BASE || "/",
});
