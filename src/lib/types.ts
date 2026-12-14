export type Post = {
  id: string;
  title: string;
  category: string;
  publishedAt: string; // ISO 8601
  thumbnail?: { url: string } | null;
  content?: string; // HTML（本文）
  wide?: boolean; // トップの一覧で幅広(2列分)に表示するカード
  href?: string; // 記事ページ以外（固定ページ等）へ直接リンクしたいとき。未指定なら /posts/{id}/
  legacyUrl?: string; // 旧サイト(WordPress)の記事URL。本文が未移行のとき「元の記事」へのリンクに使う
};

/** 固定ページ（学びと特徴・専門領域・カリキュラム・大学院）。content は WordPress から整理した HTML */
export type Page = {
  slug: string;
  title: string;
  tab: string; // 左上の緑タブに出す短い名前
  description: string;
  content: string;
};

export type StaffLink = { label: string; url: string };
export type StaffMember = {
  group: string;
  role: string;
  name: string;
  nameEn: string;
  fields: string[];
  photoUrl: string;
  links: StaffLink[];
};
export type StaffGroup = { key: string; label: string; color: string; members: StaffMember[] };

export type SideLink = { title: string; url: string; date: string };
export type Sidebar = { latest: SideLink[]; admission: SideLink[]; tags: string[] };
