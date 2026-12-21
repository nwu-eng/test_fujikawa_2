// 取り込んだ固定ページ（src/seed/pages/<スラッグ>.html）から、不要な「見出しから次の見出しまで」を取り除きます。
//
//   node scripts/trim-page.mjs transfer-admission --list                          … 見出しの一覧を表示（まずこれで確認）
//   node scripts/trim-page.mjs transfer-admission --remove "募集の概要" --dry     … 何が消えるか確認だけ（変更しない）
//   node scripts/trim-page.mjs transfer-admission --remove "募集の概要" --remove "出願資格"   … 実際に削除（元は .bak に保存）
//
// 「--remove "文字"」は、その文字を含む最初の見出しから、同じ階層以上の次の見出しの直前までを消します。
// 途中で <div> の開閉がずれる場合は、壊れたHTMLにならないよう何も変更せず中止します。
// 注意: migrate:pages を --force 付きで再実行すると、削除は元に戻ります。
import { readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--remove");
const removes = args.flatMap((a, i) => (a === "--remove" && args[i + 1] ? [args[i + 1]] : []));
const list = args.includes("--list");
const dry = args.includes("--dry");
if (!slug || (!list && removes.length === 0)) {
  console.error('使い方: node scripts/trim-page.mjs <スラッグ> --list | --remove "見出しの文字" [--dry]');
  process.exit(1);
}
const file = resolve(dirname(fileURLToPath(import.meta.url)), `../src/seed/pages/${slug}.html`);
if (!existsSync(file)) { console.error(`見つかりません: ${file}`); process.exit(1); }
let html = readFileSync(file, "utf8");

const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const headings = (h) => [...h.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: +m[1], text: strip(m[2]), start: m.index }));
const count = (s, re) => (s.match(re) ?? []).length;

if (list) {
  headings(html).forEach((h, i) => console.log(`${String(i + 1).padStart(2)}. ${"  ".repeat(h.level - 1)}h${h.level} ${h.text}`));
  process.exit(0);
}

let out = html;
for (const needle of removes) {
  const hs = headings(out);
  const i = hs.findIndex((h) => h.text.includes(needle));
  if (i < 0) { console.error(`見出しが見つかりません: 「${needle}」（--list で確認してください）`); process.exit(1); }
  const next = hs.slice(i + 1).find((h) => h.level <= hs[i].level);
  const end = next ? next.start : out.length;
  const chunk = out.slice(hs[i].start, end);
  const bal = count(chunk, /<div\b/g) - count(chunk, /<\/div>/g);
  console.log(`${dry ? "[dry] " : ""}削除: h${hs[i].level} 「${hs[i].text}」 〜 ${next ? `次の見出し「${next.text}」の直前` : "末尾"}（${strip(chunk).length}文字）`);
  console.log(`      先頭: ${strip(chunk).slice(0, 70)}…`);
  if (bal !== 0) {
    console.error(`中止: この範囲は <div> の開閉が合いません（差 ${bal}）。壊れたHTMLになるため変更しませんでした。ファイルを送ってもらえれば個別に直します。`);
    process.exit(1);
  }
  out = out.slice(0, hs[i].start) + out.slice(end);
}
if (!dry) {
  copyFileSync(file, `${file}.bak`);
  writeFileSync(file, out);
  console.log(`保存しました（元のファイルは ${slug}.html.bak）`);
}
