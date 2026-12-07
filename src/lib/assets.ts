/**
 * 画像・ファイルの置き場所を一括で切り替える仕組み。
 * 旧サイトの `https://eng.nara-wu.ac.jp/wp-content/` を、実際に画像が置かれている場所に読み替えます。
 *
 *  - 既定: さくら（https://nwu-eng.sakura.ne.jp/nwu-eng/wp-content/）
 *  - 変更: .env の ASSET_BASE を書き換える（末尾は wp-content/ まで）
 *  - 読み替えを止める（元のURLのまま）: ASSET_BASE=https://eng.nara-wu.ac.jp/wp-content/
 */
const FROM = "https://eng.nara-wu.ac.jp/wp-content/";
const DEFAULT_TO = "https://nwu-eng.sakura.ne.jp/nwu-eng/wp-content/";

const raw = (import.meta.env.ASSET_BASE as string | undefined)?.trim();
const TO = raw ? (raw.endsWith("/") ? raw : `${raw}/`) : DEFAULT_TO;

export const assetUrl = <T extends string | null | undefined>(url: T): T =>
  (typeof url === "string" ? url.split(FROM).join(TO) : url) as T;

/** HTML の中の画像・リンクのURLをまとめて読み替える */
export const rewriteAssets = (html: string): string => (html ? html.split(FROM).join(TO) : html);
