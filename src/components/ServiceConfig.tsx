"use client";

import { useState } from "react";

import { Problem } from "@/components/Field";
import { quietButtonClassName } from "@/components/MessageForm";
import { SiteForm } from "@/components/SiteForm";
import { useChange } from "@/components/useChange";
import type { Site } from "@/lib/admin";
import { formatMs } from "@/lib/format";

/** One service in the settings: how it's checked, with buttons to edit, move and remove it. */
export function ServiceConfig({ site, first, last }: { site: Site; first: boolean; last: boolean }) {
  const [editing, setEditing] = useState(false);
  const { save, saving, error } = useChange();
  const { id, name, url, degradedMs, expectedStatus, mustContain, alerts } = site;
  const move = (by: -1 | 1) => save({ action: "move-site", service: id, by });
  const remove = () => {
    const question = `Remove ${name}? It comes off the status page with its incidents, and checks and emails stop. Add it again with the same name to get its history back.`;
    if (window.confirm(question)) save({ action: "remove-site", service: id });
  };
  if (editing) {
    return (
      <li className="p-5">
        <h3 className="mb-4 font-semibold break-words">Edit {name}</h3>
        <SiteForm id={id} initial={site} onClose={() => setEditing(false)} />
      </li>
    );
  }
  const rules = [
    `Slow after ${formatMs(degradedMs)}`,
    expectedStatus && `Expects ${expectedStatus}`,
    mustContain && `Looks for “${mustContain}”`,
    !alerts && "No alert emails",
  ].filter(Boolean);
  return (
    <li className="p-5" aria-busy={saving}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-60">
          <h3 className="font-semibold break-words">{name}</h3>
          <p className="text-sm break-all text-zinc-600 dark:text-zinc-400">{url.replace(/^https:\/\//i, "")}</p>
          <p className="mt-1 text-sm break-words text-zinc-500 dark:text-zinc-400">{rules.join(" · ")}</p>
        </div>
        <div className="-mx-3 -my-1 flex shrink-0 sm:ml-0">
          {!(first && last) && (
            <>
              <button
                type="button"
                aria-label={`Move ${name} up`}
                onClick={() => move(-1)}
                disabled={saving || first}
                className={quietButtonClassName}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Move ${name} down`}
                onClick={() => move(1)}
                disabled={saving || last}
                className={quietButtonClassName}
              >
                ↓
              </button>
            </>
          )}
          <button type="button" onClick={() => setEditing(true)} disabled={saving} className={quietButtonClassName}>
            Edit<span className="sr-only"> {name}</span>
          </button>
          <button type="button" onClick={remove} disabled={saving} className={quietButtonClassName}>
            Remove<span className="sr-only"> {name}</span>
          </button>
        </div>
      </div>
      <Problem>{error}</Problem>
    </li>
  );
}
