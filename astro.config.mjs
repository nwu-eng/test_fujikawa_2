// @ts-check
import { defineConfig } from "astro/config";

// 静的サイト(SSG)として書き出します。URL は WordPress と同じ /staff/ /graduate/ のようなディレクトリ形式です。
export default defineConfig({
  output: "static",
});
