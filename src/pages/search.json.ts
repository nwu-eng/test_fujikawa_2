import { getPosts, formatDate } from "../lib/cms";

export async function GET() {
  const posts = await getPosts();
  const body = posts.map((p) => ({ id: p.id, title: p.title, category: p.category, date: formatDate(p.publishedAt) }));
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
}
