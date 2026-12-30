import { alertEmail, type Alert } from "./alertEmail";
import type { Result } from "./check";
import type { Service } from "./services";
import { getRecipients, readSettings } from "./settings";

type Change = { id: number; service: string; state: string; message: string };

/**
 * Emails everyone in `alert_emails` about the incidents that the check at `now` moved to a new stage, apart from
 * services with alerts turned off.
 */
export async function sendAlerts(env: CloudflareEnv, services: Service[], results: Result[], now: number) {
  const { EMAIL: sender, ALERT_FROM: address } = env;
  // Not set up, which is fine.
  if (!sender || !address) return;
  const { results: changes } = await env.DB.prepare(
    `SELECT u.id, i.service, u.status AS state, u.message
     FROM incident_updates u JOIN incidents i ON i.id = u.incident_id WHERE u.created_at = ?1 ORDER BY u.id`,
  )
    .bind(now)
    .all<Change>();
  const muted = new Set(services.filter(({ alerts }) => !alerts).map(({ id }) => id));
  const wanted = changes.filter(({ service }) => !muted.has(service));
  if (!wanted.length) return;

  const alerts = wanted.map(({ service, state, message }): Alert => {
    const { name = service, url } = services.find(({ id }) => id === service) ?? {};
    const result = results.find((result) => result.service === service);
    return {
      name,
      url,
      status:
        state === "monitoring" || state === "resolved" ? state : result?.status === "outage" ? "outage" : "degraded",
      message,
      reason: result?.reason,
    };
  });
  const [people, { siteName, statusUrl }] = await Promise.all([getRecipients(env), readSettings(env)]);

  // One each, so an address Cloudflare refuses doesn't stop the others.
  const sent = await Promise.allSettled(
    people.map(({ email, timeZone }) => {
      const send = () =>
        sender.send({
          from: { name: `${siteName} Status`, email: address },
          to: email,
          ...alertEmail(alerts, now, { timeZone, siteName, statusUrl }),
        });
      return send().catch(send);
    }),
  );
  for (const result of sent) {
    if (result.status === "rejected") console.error(`Incident email not sent: ${result.reason}`);
  }
}
