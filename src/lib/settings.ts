import { getCloudflareContext } from "@opennextjs/cloudflare";
import { connection } from "next/server";
import { cache } from "react";

import { readSettings } from "@/checker/settings";

/** Read on each request, so a page is never built with someone else's. */
export const getSettings = cache(async () => {
  await connection();
  const settings = await readSettings(getCloudflareContext().env);
  return { ...settings, appUrl: /^https?:\/\//i.test(settings.appUrl) ? settings.appUrl : "" };
});
