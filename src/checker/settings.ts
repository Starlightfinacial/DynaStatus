export type Settings = {
  siteName: string;
  /** Where the "Open app" button goes. Empty for no button. */
  appUrl: string;
  /** The status page's own address, for alert emails. */
  statusUrl: string;
  /** When each day starts in the uptime history. */
  timeZone: string;
};

/** What was saved in /admin/settings, or else `vars` in wrangler.jsonc. */
export async function readSettings(env: CloudflareEnv): Promise<Settings> {
  const saved: Partial<Settings> = {};
  try {
    const { results } = await env.DB.prepare(`SELECT key, value FROM settings`).all<{ key: string; value: string }>();
    Object.assign(saved, Object.fromEntries(results.map(({ key, value }) => [key, value])));
  } catch (error) {
    // The page still has to load, to say that something's wrong.
    console.warn("Couldn't load the settings. Has the database been set up?", error);
  }
  return {
    siteName: saved.siteName || env.SITE_NAME || "Service",
    appUrl: saved.appUrl ?? env.APP_URL ?? "",
    statusUrl: saved.statusUrl ?? env.STATUS_URL ?? "",
    timeZone: saved.timeZone || env.TIME_ZONE || "UTC",
  };
}

export function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en-AU", { timeZone: value });
    return value !== "";
  } catch {
    return false;
  }
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** The address with https:// if it has no protocol, empty if it's empty, or null if it isn't a web address. */
function parseLink(value: string): string | null {
  if (!value) return "";
  const url = /^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^/]+:\d/.test(value) ? value : `https://${value}`;
  return URL.canParse(url) && /^https?:$/.test(new URL(url).protocol) && url.length <= 500 ? url : null;
}

export async function saveSettings(env: CloudflareEnv, input: Record<string, unknown>) {
  const siteName = text(input.siteName);
  const appUrl = parseLink(text(input.appUrl));
  const statusUrl = parseLink(text(input.statusUrl));
  const timeZone = text(input.timeZone);
  if (!siteName) return "Give the page a name.";
  if (siteName.length > 60) return "Keep the name under 60 characters.";
  if (appUrl === null) return "The app link isn't a web address. Use one like https://app.example.com.";
  if (statusUrl === null) return "The status page address isn't a web address. Use one like https://status.example.com.";
  if (!isTimeZone(timeZone)) return "That's not a time zone. Use one like Europe/London.";

  const save = env.DB.prepare(
    `INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
  );
  await env.DB.batch(
    Object.entries({ siteName, appUrl, statusUrl, timeZone }).map(([key, value]) => save.bind(key, value)),
  );
  return null;
}

export type Recipient = { email: string; timeZone: string };

/** Cloudflare limits how much one run can do on its free plan, and each address is sent its own email. */
const MAX_RECIPIENTS = 10;

export async function getRecipients(env: CloudflareEnv): Promise<Recipient[]> {
  const { results } = await env.DB.prepare(
    `SELECT email, timezone AS timeZone FROM alert_emails ORDER BY email`,
  ).all<Recipient>();
  return results;
}

/** Adds someone to the alert emails, or changes their time zone. */
export async function addRecipient(env: CloudflareEnv, input: Record<string, unknown>) {
  const email = text(input.email).toLowerCase();
  const timeZone = text(input.timeZone);
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email) || email.length > 254) return "That's not an email address.";
  if (!isTimeZone(timeZone)) return "That's not a time zone. Use one like Europe/London.";
  const existing = await getRecipients(env);
  if (existing.length >= MAX_RECIPIENTS && !existing.some((known) => known.email === email)) {
    return `Alerts can go to up to ${MAX_RECIPIENTS} addresses. Remove one first.`;
  }
  await env.DB.prepare(
    `INSERT INTO alert_emails (email, timezone) VALUES (?1, ?2) ON CONFLICT (email) DO UPDATE SET timezone = excluded.timezone`,
  )
    .bind(email, timeZone)
    .run();
  return null;
}

export async function removeRecipient(env: CloudflareEnv, email: unknown) {
  if (typeof email !== "string") return "That's not an email address.";
  await env.DB.prepare(`DELETE FROM alert_emails WHERE email = ?1`).bind(email).run();
  return null;
}
