import type { D1Database } from "@cloudflare/workers-types";

export type Service = {
  id: string;
  name: string;
  description: string;
  url: string;
  /** Slower than this many milliseconds is degraded. */
  degradedMs: number;
  /** The HTTP status that means it's working. Null means any success. */
  expectedStatus: number | null;
  /** Text the response has to include. Empty means anything will do. */
  mustContain: string;
  /** Whether its incidents send alert emails. */
  alerts: boolean;
  /** Shown instead of what the checks say. Null when it's automatic. */
  chosenStatus: ChosenStatus | null;
};

export const CHOSEN_STATUSES = ["operational", "degraded", "outage", "maintenance", "offline", "unknown"] as const;
type ChosenStatus = (typeof CHOSEN_STATUSES)[number];

/** Down on purpose, so failing checks are expected. */
export const isPaused = ({ chosenStatus }: Service) => chosenStatus === "maintenance" || chosenStatus === "offline";

/** Everything we monitor, in display order. Services without a URL are left out. */
export async function getServices(db: D1Database): Promise<Service[]> {
  const { results } = await db
    .prepare(
      `SELECT id, name, description, TRIM(url) AS url, degraded_ms AS degradedMs,
         expected_status AS expectedStatus, must_contain AS mustContain, alerts, chosen_status AS chosenStatus
       FROM services WHERE TRIM(url) <> '' ORDER BY position, id`,
    )
    .all<Omit<Service, "alerts"> & { alerts: number }>();
  // A plain domain such as "example.com" works too.
  return results.map((service) => ({
    ...service,
    alerts: service.alerts === 1,
    url: /^https?:\/\//i.test(service.url) ? service.url : `https://${service.url}`,
  }));
}
