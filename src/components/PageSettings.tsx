"use client";

import { useState } from "react";

import type { Settings } from "@/checker/settings";
import { addressProps, Field, Problem } from "@/components/Field";
import { submitButtonClassName } from "@/components/MessageForm";
import { TIME_ZONES_ID } from "@/components/TimeZones";
import { useChange } from "@/components/useChange";

/** The page's name, links and time zone. */
export function PageSettings({ initial }: { initial: Settings }) {
  const { save, saving, error } = useChange();
  const [settings, setSettings] = useState(initial);
  const [saved, setSaved] = useState(false);
  const change = (fields: Partial<Settings>) => {
    setSettings({ ...settings, ...fields });
    setSaved(false);
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(false);
        save({ action: "save-settings", ...settings }, () => setSaved(true));
      }}
      className="space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Name"
          hint="Shown on the page and in alert emails."
          required
          maxLength={60}
          value={settings.siteName}
          onChange={(siteName) => change({ siteName })}
        />
        <Field
          label="Time zone"
          hint="When each day starts in the uptime history."
          list={TIME_ZONES_ID}
          {...addressProps}
          required
          value={settings.timeZone}
          onChange={(timeZone) => change({ timeZone })}
        />
        <Field
          label="App link (optional)"
          hint="Adds an Open app button to the page."
          placeholder="https://app.example.com"
          inputMode="url"
          {...addressProps}
          maxLength={500}
          value={settings.appUrl}
          onChange={(appUrl) => change({ appUrl })}
        />
        <Field
          label="Status page address (optional)"
          hint="Adds a link to this page in alert emails."
          placeholder="https://status.example.com"
          inputMode="url"
          {...addressProps}
          maxLength={500}
          value={settings.statusUrl}
          onChange={(statusUrl) => change({ statusUrl })}
        />
      </div>
      <Problem>{error}</Problem>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className={submitButtonClassName}>
          {saving ? "Saving…" : "Save"}
        </button>
        <p role="status" className="text-sm text-zinc-500 dark:text-zinc-400">
          {saved && !saving && !error ? "Saved." : ""}
        </p>
      </div>
    </form>
  );
}
