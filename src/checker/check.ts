import type { Service } from "./services";

export type Status = "operational" | "degraded" | "outage";
export type Result = {
  service: string;
  name: string;
  status: Status;
  latencyMs: number;
  /** What went wrong, for our logs and alert emails only. */
  reason?: string;
};

const formatMs = (ms: number) => `${ms.toLocaleString("en-AU")} ms`;

/** The longest a check waits. Also the highest slow limit. */
export const TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 3_000;

/** Checks a service, retrying once so a single blip doesn't open an incident. */
export async function checkService(service: Service): Promise<Result> {
  const first = await checkOnce(service);
  if (first.status === "operational") return first;
  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  return checkOnce(service);
}

/** What a check needs to know. */
export type Target = Pick<Service, "id" | "name" | "url" | "degradedMs" | "expectedStatus" | "mustContain">;

export async function checkOnce(target: Target): Promise<Result> {
  const { id, name, url, degradedMs, expectedStatus, mustContain } = target;
  const started = Date.now();
  const result = (status: Status, reason?: string): Result => ({
    service: id,
    name,
    status,
    latencyMs: Date.now() - started,
    reason,
  });

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "DynaStatus", "Cache-Control": "no-cache" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // Reading the body also proves the whole response arrived.
    const body = await response.text();
    if (expectedStatus ? response.status !== expectedStatus : !response.ok) {
      return result("outage", `HTTP ${response.status}${expectedStatus ? `, not ${expectedStatus}` : ""}`);
    }
    if (mustContain && !body.toLowerCase().includes(mustContain.toLowerCase())) {
      return result("outage", `Text missing: "${mustContain}"`);
    }

    const ok = result("operational");
    if (ok.latencyMs <= degradedMs) return ok;
    return {
      ...ok,
      status: "degraded",
      reason: `Took ${formatMs(ok.latencyMs)}, above the ${formatMs(degradedMs)} limit`,
    };
  } catch (error) {
    return result("outage", error instanceof Error ? error.message : String(error));
  }
}
