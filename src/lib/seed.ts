/**
 * WordPress（旧サイト）から抽出した初期データ。
 * microCMS が未設定／未作成のAPIのときの代替として使い、`npm run seed` で microCMS に投入する元データにもなります。
 */
import type { Post, Sidebar, StaffMember } from "./types";
import postsJson from "../seed/posts.json";
import pagesJson from "../seed/pages.json";
import staffJson from "../seed/staff.json";
import sidebarJson from "../seed/sidebar.json";

const html = import.meta.glob("../seed/pages/*.html", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

export const seedPosts = postsJson as unknown as Post[];
export const seedPageMeta = pagesJson as { slug: string; title: string; tab: string; description: string }[];
export const seedPageHtml = (slug: string): string => html[`../seed/pages/${slug}.html`] ?? "";
export const seedStaff = (staffJson as unknown as { people: StaffMember[] }).people;
export const seedSidebar = sidebarJson as unknown as { admission: Sidebar["admission"]; tags: string[] };
