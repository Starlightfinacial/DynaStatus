import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";

import { getServices, type Service } from "@/checker/services";
import { getRecipients } from "@/checker/settings";
import { verifyAccess } from "@/lib/verifyAccess";

/** The signed-in person's email, or null if they can't be here. Nobody can until Cloudflare Access is set up. */
export async function getAdmin() {
  const token = (await headers()).get("cf-access-jwt-assertion");
  // `next dev` only runs on our own machines, where there's no Cloudflare Access.
  if (process.env.NODE_ENV === "development") return "this computer";
  const { ACCESS_TEAM_DOMAIN: teamDomain, ACCESS_AUD: audience } = getCloudflareContext().env;
  if (!token || !teamDomain || !audience) return null;
  return verifyAccess(token, { teamDomain, audience });
}

export type Site = Service;

/** Every site with its address, which isn't public: only for someone `getAdmin` let in. */
export async function getSites(): Promise<Site[]> {
  return getServices(getCloudflareContext().env.DB);
}

/** Who gets alert emails, and whether they can be sent yet. Also only for someone `getAdmin` let in. */
export async function getAlerts() {
  const { env } = getCloudflareContext();
  return { recipients: await getRecipients(env), ready: Boolean(env.EMAIL && env.ALERT_FROM) };
}
