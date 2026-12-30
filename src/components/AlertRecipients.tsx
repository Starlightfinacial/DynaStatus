"use client";

import { useState } from "react";

import type { Recipient } from "@/checker/settings";
import { addressProps, Field, Problem } from "@/components/Field";
import { quietButtonClassName, submitButtonClassName } from "@/components/MessageForm";
import { TIME_ZONES_ID } from "@/components/TimeZones";
import { useChange } from "@/components/useChange";

/** Who gets alert emails. Adding someone again changes their time zone. */
export function AlertRecipients({ recipients, timeZone }: { recipients: Recipient[]; timeZone: string }) {
  const { save, saving, error } = useChange();
  const [person, setPerson] = useState<Recipient>({ email: "", timeZone });
  return (
    <>
      {recipients.length > 0 && (
        <ul className="mb-5 divide-y divide-black/[.06] border-b border-black/[.06] dark:divide-white/[.08] dark:border-white/[.08]">
          {recipients.map(({ email, timeZone }) => (
            <li key={email} className="flex items-center justify-between gap-4 pb-3 not-first:pt-3">
              <div className="min-w-0">
                <p className="font-medium break-all">{email}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{timeZone}</p>
              </div>
              <button
                type="button"
                onClick={() => save({ action: "remove-recipient", email })}
                disabled={saving}
                className={`${quietButtonClassName} -mr-3`}
              >
                Remove<span className="sr-only"> {email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save({ action: "add-recipient", ...person }, () => setPerson({ ...person, email: "" }));
        }}
        className="space-y-5"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Email"
            type="email"
            placeholder="you@example.com"
            {...addressProps}
            required
            maxLength={254}
            value={person.email}
            onChange={(email) => setPerson({ ...person, email })}
          />
          <Field
            label="Time zone"
            hint="For the times in their emails."
            list={TIME_ZONES_ID}
            {...addressProps}
            required
            value={person.timeZone}
            onChange={(timeZone) => setPerson({ ...person, timeZone })}
          />
        </div>
        <Problem>{error}</Problem>
        <button type="submit" disabled={saving} className={submitButtonClassName}>
          {saving ? "Saving…" : "Add email"}
        </button>
      </form>
    </>
  );
}
