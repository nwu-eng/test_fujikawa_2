/**
 * 画像・ファイルの置き場所を一括で切り替える仕組み。
 * 旧サイトの `https://eng.nara-wu.ac.jp/wp-content/` を、実際に画像が置かれている場所に読み替えます。
 *
 *  - 既定: さくら（https://nwu-eng.sakura.ne.jp/nwu-eng/wp-content/）
 *  - 変更: .env の ASSET_BASE を書き換える（末尾は wp-content/ まで）
 *  - 読み替えを止める（元のURLのまま）: ASSET_BASE=https://eng.nara-wu.ac.jp/wp-content/
 */
const DEFAULT_TO = "https://nwu-eng.sakura.ne.jp/nwu-eng/wp-content/";

import { rebaseHtml } from "./base";

const raw = (import.meta.env.ASSET_BASE as string | undefined)?.trim();
const TO = raw ? (raw.endsWith("/") ? raw : `${raw}/`) : DEFAULT_TO;

// 記事の中には、いろいろな書き方の旧URLが混ざっている:
//   https://eng.nara-wu.ac.jp/wp-content/…  http://…  //eng.nara-wu.ac.jp/…  /wp-content/…（サイト内の相対）
//   https://nwu-eng.jp/wp-content/…（さらに前のドメイン）
// どれも同じ場所（TO）に読み替える。
// 先頭が // や http の旧ドメイン付き、または属性値の先頭が /wp-content/ の相対パスのみを対象にする（さくらのURL等は触らない）
const OLD_FULL = /(?:https?:)?\/\/(?:www\.)?(?:eng\.nara-wu\.ac\.jp|nwu-eng\.jp)\/wp-content\//g;
const OLD_REL = /(["'(=\s])\/wp-content\//g;
const swap = (v: string): string => v.replace(OLD_FULL, TO).replace(OLD_REL, `$1${TO}`);

export const assetUrl = <T extends string | null | undefined>(url: T): T =>
  (typeof url === "string" ? swap(url) : url) as T;

/** HTML の中の画像・リンクのURLをまとめて読み替える */
export const rewriteAssets = (html: string): string => (html ? rebaseHtml(swap(html)) : html);
