import type { ComponentProps, ReactNode } from "react";

import { fieldClassName } from "@/components/MessageForm";

/** A labelled text box with a hint under it. */
export function Field({
  label,
  hint,
  onChange,
  ...input
}: { label: string; hint?: ReactNode; onChange: (value: string) => void } & Omit<ComponentProps<"input">, "onChange">) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        type="text"
        autoComplete="off"
        {...input}
        onChange={(event) => onChange(event.target.value)}
        className={`${fieldClassName} my-1.5`}
      />
      {hint && <span className="block text-sm text-zinc-500 dark:text-zinc-400">{hint}</span>}
    </label>
  );
}

/** For an address or an email, which aren't words. */
export const addressProps = { autoCapitalize: "none", spellCheck: false } as const;

export function Problem({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm text-red-700 dark:text-red-400">
      {children}
    </p>
  );
}
