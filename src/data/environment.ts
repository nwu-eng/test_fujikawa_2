// 「実験機器と設備」カテゴリ一覧（旧サイト https://eng.nara-wu.ac.jp/archives/category/environment/ ）に並ぶカード。
// 旧サイトの並び順（新しい順）のまま。wide: true は2列分の幅のカードです。
// href … 移行済みのページは内部パス（例 "/map-floorplan/"）、未移行は旧サイトのURLのまま。
//        ページを移行したら href を内部パスに書き換えてください。
// postId … WordPress の「投稿」のとき。新サイトに記事が取り込み済みなら /posts/{id}/ へ、なければ legacyUrl へ向かいます。
import type { Post } from "../lib/types";

const UP = "https://eng.nara-wu.ac.jp/wp-content/uploads";

export type EnvItem = Post & { postId?: string };

export const environmentItems: EnvItem[] = [
  {
    id: "4904",
    postId: "4904",
    title: "[コラム] 生体医工学エリアの実験と機器①",
    category: "特集",
    publishedAt: "2022-07-11T00:00:00+09:00",
    thumbnail: { url: `${UP}/2022/05/20220523-thumb.jpg` },
    legacyUrl: "https://eng.nara-wu.ac.jp/archives/2022-07/4904/",
  },
  {
    id: "1548",
    title: "NWU-Design-Lab",
    category: "コンテンツ更新",
    publishedAt: "2022-04-25T00:00:00+09:00",
    thumbnail: { url: `${UP}/2022/04/workshop-thumb.jpg` },
    href: "https://eng.nara-wu.ac.jp/ws-multipurpose/",
    wide: true,
  },
  {
    id: "4509",
    title: "生体医工学 実験室紹介",
    category: "特集",
    publishedAt: "2022-04-18T00:00:00+09:00",
    thumbnail: { url: `${UP}/2022/04/seitai-thumb2.jpg` },
    href: "https://eng.nara-wu.ac.jp/seikatsukenkou/",
    wide: true,
  },
  {
    id: "3696",
    title: "固体高分解能ＮＭＲ測定装置",
    category: "特集",
    publishedAt: "2022-02-28T00:00:00+09:00",
    thumbnail: { url: `${UP}/2022/02/koubunshi-2-web-500x333.jpg` },
    href: "https://eng.nara-wu.ac.jp/facility-solid-state-nmr/",
  },
  {
    id: "3629",
    title: "人工気候室",
    category: "特集",
    publishedAt: "2022-02-24T00:00:00+09:00",
    thumbnail: { url: `${UP}/2022/02/kikoushitsu-1-edited5x7-500x700.jpg` },
    href: "https://eng.nara-wu.ac.jp/facility-climatoron/",
    wide: true,
  },
  {
    id: "3810",
    title: "H棟フロアと構内案内",
    category: "コンテンツ更新",
    publishedAt: "2022-02-22T00:00:00+09:00",
    thumbnail: { url: `${UP}/2022/06/floor-1f-500x702.png` },
    href: "/map-floorplan/", // 移行済み
    wide: true,
  },
];
