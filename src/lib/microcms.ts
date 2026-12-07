import { createClient } from "microcms-js-sdk";

const domain = import.meta.env.MICROCMS_SERVICE_DOMAIN as string | undefined;
const apiKey = import.meta.env.MICROCMS_API_KEY as string | undefined;

/** 環境変数が揃っているときだけ microCMS を使う。無ければ src/seed のデータで動く */
export const cmsEnabled = Boolean(domain && apiKey);

let client: ReturnType<typeof createClient> | undefined;
export function getClient() {
  if (!cmsEnabled) throw new Error("MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY が未設定です");
  return (client ??= createClient({ serviceDomain: domain!, apiKey: apiKey! }));
}
