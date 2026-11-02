import { createClient } from 'microcms-js-sdk';
import dotenv from 'dotenv';

// .env ファイルの環境変数を読み込む
dotenv.config();

// microCMSクライアントの設定（書き込み用キーを使用）
const client = createClient({
  serviceDomain: process.env.MICROCMS_SERVICE_DOMAIN,
  apiKey: process.env.MICROCMS_API_KEY,
});

// 移行元のWordPressサイトのURL（※ご自身のドメインに書き換えてください）
const WP_API_URL = 'https://eng.nara-wu.ac.jp/wp-json/wp/v2/posts?per_page=100';

async function migrate() {
  try {
    console.log('🔄 WordPressから記事を取得しています...');
    const response = await fetch(WP_API_URL);
    const posts = await response.json();

    if (!Array.isArray(posts) || posts.length === 0) {
      console.log('⚠️ 移行対象の記事が見つかりませんでした。');
      return;
    }

    console.log(`📦 ${posts.length}件の記事が見つかりました。microCMSへの移行を開始します...\n`);

    for (const post of posts) {
      const title = post.title.rendered;
      const content = post.content.rendered;
      const publishedAt = post.date;

      // microCMSへデータを登録（※endpoint名はご自身の環境に合わせてください。例: 'contents' や 'blog'）
      await client.create({
        endpoint: 'contents', 
        content: {
          title: title,
          content: content,
          publishedAt: publishedAt,
        },
      });

      console.log(`✅ 移行成功: ${title}`);
    }

    console.log('\n🎉 すべての記事の移行が完了しました！');
  } catch (error) {
    console.error('❌ 移行中にエラーが発生しました:', error);
  }
}

migrate();