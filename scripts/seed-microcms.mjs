// src/seed の内容を microCMS に投入します（API は管理画面で先に作成しておく）。
//   npm run seed            … pages と staff を投入（既存は上書き）
//   npm run seed -- --dry   … 送信せず件数だけ表示
// 必要な環境変数: MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY（書き込み権限付き）
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../src/seed");
const dry = process.argv.includes("--dry");
const domain = process.env.MICROCMS_SERVICE_DOMAIN;
const key = process.env.MICROCMS_API_KEY;
if (!dry && (!domain || !key)) {
  console.error("MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY を .env に設定してください");
  process.exit(1);
}
const json = (f) => JSON.parse(readFileSync(resolve(root, f), "utf8"));
const base = `https://${domain}.microcms.io/api/v1`;

async function call(method, path, body) {
  const res = await fetch(`${base}/${path}`, {
    method,
    headers: { "X-MICROCMS-API-KEY": key, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${await res.text()}`);
}
/** contentId 指定で作成し、既にあれば更新 */
async function upsert(endpoint, id, body) {
  if (dry) return console.log(`[dry] ${endpoint}/${id}`);
  try {
    await call("PUT", `${endpoint}/${id}`, body);
  } catch (e) {
    if (!String(e).includes("→ 409") && !String(e).includes("→ 400")) throw e;
    await call("PATCH", `${endpoint}/${id}`, body);
  }
  console.log(`ok ${endpoint}/${id}`);
}

for (const p of json("pages.json")) {
  const content = readFileSync(resolve(root, "pages", `${p.slug}.html`), "utf8");
  await upsert("pages", p.slug, { title: p.title, tab: p.tab, description: p.description, content });
}

const { people } = json("staff.json");
let i = 0;
for (const m of people) {
  i++;
  // リスト形式APIは contentId なしで POST（再実行すると重複するので、初回のみ実行）
  const body = {
    group: [m.group], role: m.role, name: m.name, nameEn: m.nameEn,
    fields: m.fields.join("\n"), photoUrl: m.photoUrl,
    links: m.links.map((l) => `${l.label}｜${l.url}`).join("\n"), order: i,
  };
  if (dry) { console.log(`[dry] staff ${m.name}`); continue; }
  await call("POST", "staff", body);
  console.log(`ok staff ${m.name}`);
}
