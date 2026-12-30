import type { Metadata } from "next";
import Link from "next/link";

import { AdminNav, SignedOut } from "@/components/AdminNav";
import { IncidentEditor } from "@/components/IncidentEditor";
import { NewIncident } from "@/components/NewIncident";
import { ServiceStatus } from "@/components/ServiceStatus";
import { getAdmin } from "@/lib/admin";
import { getStatus } from "@/lib/status";
import { cardClassName, summaryClassName } from "@/lib/statusStyles";

export const metadata: Metadata = { title: "Manage status", robots: { index: false, follow: false } };

/** Not streamed with Suspense: React would hydrate that part last, and miss a click made before then. */
export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-10">
      <AdminNav current="/admin" />
      <h1 className="text-3xl font-semibold tracking-tight">Manage status</h1>
      <Controls />
    </div>
  );
}

async function Controls() {
  if (!(await getAdmin())) return <SignedOut />;
  const status = await getStatus();
  if (!status)
    return <p className="mt-4 text-zinc-600 dark:text-zinc-400">The status won&apos;t load. Try again in a minute.</p>;

  const { services, incidents, loadedAt } = status;
  const ongoing = incidents.filter(({ resolvedAt }) => resolvedAt === null);
  const past = incidents.filter(({ resolvedAt }) => resolvedAt !== null);
  const free = services.filter(({ name }) => !ongoing.some(({ service }) => service === name));
  return (
    <>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">Changes show on the status page straight away.</p>

      <section aria-labelledby="services" className="mt-10">
        <h2 id="services" className="text-xl font-semibold tracking-tight">
          Services
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Degraded, Outage, Maintenance and Offline open an incident, and Operational closes it. Automatic leaves both
          to the checks.
        </p>
        {services.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            Nothing is being checked yet. Add your first service in{" "}
            <Link href="/admin/settings" prefetch={false} className="font-medium underline underline-offset-4">
              Settings
            </Link>
            .
          </p>
        ) : (
          <ul className={`${cardClassName} mt-4 divide-y divide-black/[.06] dark:divide-white/[.08]`}>
            {services.map(({ id, name, chosenStatus, checkedStatus }) => (
              <ServiceStatus key={id} service={{ id, name, chosenStatus, checkedStatus }} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="ongoing" className="mt-12">
        <h2 id="ongoing" className="text-xl font-semibold tracking-tight">
          Ongoing incidents
        </h2>
        {ongoing.length === 0 && <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">Nothing right now.</p>}
        {ongoing.map((incident) => (
          <IncidentEditor key={incident.id} incident={incident} loadedAt={loadedAt} />
        ))}
        {free.length > 0 && <NewIncident services={free.map(({ id, name }) => ({ id, name }))} />}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past" className="mt-12">
          <h2 id="past" className="text-xl font-semibold tracking-tight">
            Past incidents
          </h2>
          {past.slice(0, 5).map((incident) => (
            <IncidentEditor key={incident.id} incident={incident} loadedAt={loadedAt} />
          ))}
          {past.length > 5 && (
            <details className="group/older">
              <summary
                className={`${summaryClassName} mt-6 text-sm font-medium underline underline-offset-4 group-open/older:hidden`}
              >
                Show {past.length - 5} older
              </summary>
              {past.slice(5).map((incident) => (
                <IncidentEditor key={incident.id} incident={incident} loadedAt={loadedAt} />
              ))}
            </details>
          )}
        </section>
      )}
    </>
  );
}
