"use client";

import { useState, useTransition } from "react";

import { tryService, type SiteFields } from "@/app/admin/actions";
import { addressProps, Field, Problem } from "@/components/Field";
import { openButtonClassName, quietButtonClassName, submitButtonClassName } from "@/components/MessageForm";
import { useChange } from "@/components/useChange";

const NEW: SiteFields = {
  name: "",
  url: "",
  description: "",
  degradedMs: 1000,
  expectedStatus: null,
  mustContain: "",
  alerts: true,
};

/** Adds a service, or edits the one with this `id`. It's tried first, so a mistyped address isn't saved. */
export function SiteForm({ id, initial = NEW, onClose }: { id?: string; initial?: SiteFields; onClose: () => void }) {
  const { save, saving, error } = useChange();
  const [testing, startTesting] = useTransition();
  const [tested, setTested] = useState<{ working: boolean; message: string } | null>(null);
  const [site, setSite] = useState({
    ...initial,
    // Kept as typed, so the box can be cleared.
    degradedMs: String(initial.degradedMs),
    expectedStatus: String(initial.expectedStatus ?? ""),
  });
  const change = (fields: Partial<typeof site>) => {
    setSite({ ...site, ...fields });
    setTested(null);
  };
  const fields = (): SiteFields => ({
    name: site.name,
    url: site.url,
    description: site.description,
    degradedMs: Number(site.degradedMs),
    expectedStatus: site.expectedStatus.trim() ? Number(site.expectedStatus) : null,
    mustContain: site.mustContain,
    alerts: site.alerts,
  });
  const test = () =>
    startTesting(async () => {
      let result;
      try {
        // It can be tried before it has a name.
        result = await tryService({ ...fields(), name: site.name.trim() || "Test" });
      } catch {
        result = { working: false, message: "The test didn't run. Check your connection, or reload the page." };
      }
      startTesting(() => setTested(result));
    });
  const busy = saving || testing;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setTested(null);
        save(id ? { action: "edit-site", service: id, ...fields() } : { action: "add-site", ...fields() }, onClose);
      }}
      className="space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Name"
          hint="Shown on the status page."
          placeholder="Docs"
          required
          maxLength={60}
          value={site.name}
          onChange={(name) => change({ name })}
        />
        <Field
          label="Description (optional)"
          hint="Shown under the name."
          placeholder="Guides and help"
          maxLength={200}
          value={site.description}
          onChange={(description) => change({ description })}
        />
      </div>
      <Field
        label="Address to check"
        hint="Not shown on the status page."
        placeholder="docs.example.com"
        inputMode="url"
        {...addressProps}
        required
        maxLength={500}
        value={site.url}
        onChange={(url) => change({ url })}
      />

      <fieldset className="border-t border-black/[.06] pt-5 dark:border-white/[.08]">
        <legend className="sr-only">Checks</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Slow after (ms)"
            hint="Slower than this shows as Degraded."
            type="number"
            required
            min={1}
            max={10000}
            value={site.degradedMs}
            onChange={(degradedMs) => change({ degradedMs })}
          />
          <Field
            label="Expected HTTP status (optional)"
            hint="Empty accepts any success. Use 401 for an address that needs a sign-in."
            type="number"
            min={200}
            max={599}
            placeholder="Any success"
            value={site.expectedStatus}
            onChange={(expectedStatus) => change({ expectedStatus })}
          />
        </div>
        <div className="mt-5">
          <Field
            label="Text to look for (optional)"
            hint="If the response doesn't include this, it counts as an outage."
            placeholder={'"database":"connected"'}
            {...addressProps}
            maxLength={200}
            value={site.mustContain}
            onChange={(mustContain) => change({ mustContain })}
          />
        </div>
        <label className="mt-5 flex items-center gap-2.5 text-sm font-medium">
          <input
            type="checkbox"
            checked={site.alerts}
            onChange={(event) => change({ alerts: event.target.checked })}
            className="size-4 accent-black dark:accent-white"
          />
          Send alert emails for this service
        </label>
      </fieldset>

      <Problem>{error}</Problem>
      {tested && (
        <p
          role="status"
          className={`text-sm ${tested.working ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}
        >
          {tested.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={busy} className={submitButtonClassName}>
          {saving ? "Checking…" : id ? "Save" : "Add service"}
        </button>
        <button
          type="button"
          onClick={test}
          disabled={busy || !site.url.trim()}
          className={`${openButtonClassName} mt-0! disabled:opacity-50`}
        >
          {testing ? "Testing…" : "Test"}
        </button>
        <button type="button" onClick={onClose} disabled={busy} className={quietButtonClassName}>
          Cancel
        </button>
      </div>
    </form>
  );
}
