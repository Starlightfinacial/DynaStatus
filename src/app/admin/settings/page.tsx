import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminNav, SignedOut } from "@/components/AdminNav";
import { AlertRecipients } from "@/components/AlertRecipients";
import { NewSite } from "@/components/NewSite";
import { PageSettings } from "@/components/PageSettings";
import { ServiceConfig } from "@/components/ServiceConfig";
import { TimeZones } from "@/components/TimeZones";
import { getAdmin, getAlerts, getSites } from "@/lib/admin";
import { getSettings } from "@/lib/settings";
import { cardClassName } from "@/lib/statusStyles";

export const metadata: Metadata = { title: "Settings", robots: { index: false, follow: false } };

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-10">
      <AdminNav current="/admin/settings" />
      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
      <Controls />
    </div>
  );
}

async function Controls() {
  if (!(await getAdmin())) return <SignedOut />;
  const [sites, alerts, settings] = await Promise.all([getSites(), getAlerts(), getSettings()]);
  return (
    <>
      <TimeZones />
      <Section id="services" title="Services" about="What's checked every minute, in the order the status page shows it.">
        {sites.length > 0 && (
          <ul className={`${cardClassName} mt-4 divide-y divide-black/[.06] dark:divide-white/[.08]`}>
            {sites.map((site, i) => (
              <ServiceConfig key={site.id} site={site} first={i === 0} last={i === sites.length - 1} />
            ))}
          </ul>
        )}
        <NewSite />
      </Section>

      <Section
        id="alerts"
        title="Alert emails"
        about="Sent each time the checks open, update or close an incident. Never shown on the status page."
      >
        {!alerts.ready && (
          <p className="mt-4 rounded-xl bg-amber-400/15 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
            Emails won&apos;t send yet, because no sending address is set up. The README&apos;s Alert emails section says
            how.
          </p>
        )}
        <div className={`${cardClassName} mt-4 p-5`}>
          <AlertRecipients recipients={alerts.recipients} timeZone={settings.timeZone} />
        </div>
      </Section>

      <Section id="page" title="Status page" about="How the page introduces itself.">
        <div className={`${cardClassName} mt-4 p-5`}>
          <PageSettings initial={settings} />
        </div>
      </Section>
    </>
  );
}

function Section({ id, title, about, children }: { id: string; title: string; about: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12 first-of-type:mt-8">
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{about}</p>
      {children}
    </section>
  );
}
