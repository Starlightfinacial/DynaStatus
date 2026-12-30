import Link from "next/link";

const PAGES = [
  { href: "/admin", label: "Status" },
  { href: "/admin/settings", label: "Settings" },
] as const;

export function AdminNav({ current }: { current: (typeof PAGES)[number]["href"] }) {
  return (
    <nav aria-label="Admin" className="mb-6 flex gap-1">
      {PAGES.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          // Fetched on click, so it never shows what was there before a change.
          prefetch={false}
          aria-current={href === current ? "page" : undefined}
          className="rounded-full px-3.5 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-black/[.05] aria-[current=page]:bg-black/[.07] aria-[current=page]:text-black dark:text-zinc-300 dark:hover:bg-white/[.08] dark:aria-[current=page]:bg-white/[.12] dark:aria-[current=page]:text-white"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function SignedOut() {
  return (
    <p className="mt-4 text-zinc-600 dark:text-zinc-400">This page is private, and you&apos;re not signed in to it.</p>
  );
}
