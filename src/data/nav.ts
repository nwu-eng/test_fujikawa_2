// 左メニュー（WordPress のメニュー構成から生成）。
// "/" で始まる href は Astro 側のページ。https:// のものは旧サイト(WordPress)の未移行ページです。
// ページを移行したら href を内部パスに書き換えてください。
export type NavLink = { label: string; href: string; external?: boolean; level?: number };
export type NavItem = NavLink & { children?: NavLink[] };

export const logoUrl = "https://eng.nara-wu.ac.jp/wp-content/uploads/2026/10/\u30ed\u30b4.png";

/** 「コンテンツ並べかえ」ドロップダウン */
export const sortMenu: NavLink[] = [
  {
    "label": "プレス・報道・受賞",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e3%83%a1%e3%83%87%e3%82%a3%e3%82%a2%e6%8e%b2%e8%bc%89/"
  },
  {
    "label": "コラム",
    "href": "https://eng.nara-wu.ac.jp/archives/category/3column/"
  },
  {
    "label": "工学部の案内",
    "href": "https://eng.nara-wu.ac.jp/archives/category/2kougaku/"
  },
  {
    "label": "大学院について",
    "href": "/graduate/"
  },
  {
    "label": "入試関連",
    "href": "https://eng.nara-wu.ac.jp/archives/category/1admission/"
  },
  {
    "label": "実験機器と設備",
    "href": "https://eng.nara-wu.ac.jp/archives/category/environment/"
  },
  {
    "label": "企業・地域連携",
    "href": "/cooperation/"
  },
  {
    "label": "研究エリア別全て",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e5%b7%a5%e5%ad%a6%e9%83%a8%e3%81%ae%e5%88%86%e9%87%8e%e3%81%a8%e9%a0%98%e5%9f%9f/"
  },
  {
    "label": "- 人間情報分野",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e5%b7%a5%e5%ad%a6%e9%83%a8%e3%81%ae%e5%88%86%e9%87%8e%e3%81%a8%e9%a0%98%e5%9f%9f/%e4%ba%ba%e9%96%93%e6%83%85%e5%a0%b1%e5%88%86%e9%87%8e/"
  },
  {
    "label": "生体医工学エリア",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e5%b7%a5%e5%ad%a6%e9%83%a8%e3%81%ae%e5%88%86%e9%87%8e%e3%81%a8%e9%a0%98%e5%9f%9f/%e4%ba%ba%e9%96%93%e6%83%85%e5%a0%b1%e5%88%86%e9%87%8e/%e7%94%9f%e4%bd%93%e5%8c%bb%e5%b7%a5%e5%ad%a6%e3%82%a8%e3%83%aa%e3%82%a2/",
    "level": 1
  },
  {
    "label": "情報エリア",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e5%b7%a5%e5%ad%a6%e9%83%a8%e3%81%ae%e5%88%86%e9%87%8e%e3%81%a8%e9%a0%98%e5%9f%9f/%e4%ba%ba%e9%96%93%e6%83%85%e5%a0%b1%e5%88%86%e9%87%8e/%e6%83%85%e5%a0%b1%e3%82%a8%e3%83%aa%e3%82%a2/",
    "level": 1
  },
  {
    "label": "- 環境デザイン分野",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e5%b7%a5%e5%ad%a6%e9%83%a8%e3%81%ae%e5%88%86%e9%87%8e%e3%81%a8%e9%a0%98%e5%9f%9f/%e7%92%b0%e5%a2%83%e3%83%87%e3%82%b6%e3%82%a4%e3%83%b3%e5%88%86%e9%87%8e/"
  },
  {
    "label": "人間環境エリア",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e5%b7%a5%e5%ad%a6%e9%83%a8%e3%81%ae%e5%88%86%e9%87%8e%e3%81%a8%e9%a0%98%e5%9f%9f/%e7%92%b0%e5%a2%83%e3%83%87%e3%82%b6%e3%82%a4%e3%83%b3%e5%88%86%e9%87%8e/%e4%ba%ba%e9%96%93%e7%92%b0%e5%a2%83%e3%82%a8%e3%83%aa%e3%82%a2/",
    "level": 1
  },
  {
    "label": "材料工学エリア",
    "href": "https://eng.nara-wu.ac.jp/archives/category/%e5%b7%a5%e5%ad%a6%e9%83%a8%e3%81%ae%e5%88%86%e9%87%8e%e3%81%a8%e9%a0%98%e5%9f%9f/%e7%92%b0%e5%a2%83%e3%83%87%e3%82%b6%e3%82%a4%e3%83%b3%e5%88%86%e9%87%8e/%e6%9d%90%e6%96%99%e5%b7%a5%e5%ad%a6%e3%82%a8%e3%83%aa%e3%82%a2/",
    "level": 1
  }
];

export const navItems: NavItem[] = [
  {
    "label": "Home",
    "href": "/"
  },
  {
    "label": "工学部について",
    "href": "#",
    "children": [
      {
        "label": "学びと特徴",
        "href": "/about-nwu-eng/"
      },
      {
        "label": "専門領域と担当教員",
        "href": "/curriculum-4areas/"
      },
      {
        "label": "特色あるカリキュラム",
        "href": "/curriculum/"
      },
      {
        "label": "H棟フロアと構内案内",
        "href": "/map-floorplan/"
      }
    ]
  },
  {
    "label": "受験生の方へ",
    "href": "#",
    "children": [
      {
        "label": "受験生向け特設サイト",
        "href": "https://www.nara-wu.ac.jp/nwu/juken/ouen/eng/",
        "external": true
      },
      {
        "label": "入試情報(入試課)",
        "href": "http://www.nara-wu.ac.jp/nyusi/nyusi2_a.html",
        "external": true
      },
      {
        "label": "探究力入試[Q3]の計画書作成について",
        "href": "https://eng.nara-wu.ac.jp/admission-3-q/"
      },
      {
        "label": "編入学試験について",
        "href": "https://eng.nara-wu.ac.jp/transfer-admission/"
      }
    ]
  },
  {
    "label": "大学院について",
    "href": "/graduate/"
  },
  {
    "label": "スタッフ紹介",
    "href": "/staff/"
  },
  {
    "label": "企業・地域連携",
    "href": "/cooperation/"
  },
  {
    "label": "実験機器と設備",
    "href": "#",
    "children": [
      {
        "label": "実験機器と設備紹介",
        "href": "https://eng.nara-wu.ac.jp/archives/category/environment/"
      },
      {
        "label": "NWU-Design-Lab",
        "href": "https://eng.nara-wu.ac.jp/ws-multipurpose/"
      }
    ]
  },
  {
    "label": "お問い合わせ",
    "href": "https://eng.nara-wu.ac.jp/contact-form/"
  },
  {
    "label": "English Info",
    "href": "https://eng.nara-wu.ac.jp/english-info/"
  },
  {
    "label": "TOKYOスマート・カルチャー・プロジェクト｜奈良女子大学 長谷研究室「複製される感性－森山大道」展覧会",
    "href": "https://eng.nara-wu.ac.jp/tscp/"
  }
];
