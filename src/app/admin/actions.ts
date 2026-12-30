"use server";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { refresh } from "next/cache";

import { applyChange } from "@/checker/admin";
import type { Recipient, Settings } from "@/checker/settings";
import { testSite } from "@/checker/sites";
import { getAdmin, type Site } from "@/lib/admin";
import type { IncidentUpdate, Status } from "@/lib/status";

export type SiteFields = Omit<Site, "id" | "chosenStatus">;

export type Change =
  | { action: "open"; service: string; message: string }
  | { action: "post"; id: number; stage: IncidentUpdate["status"]; message: string }
  | { action: "edit"; id: number; message: string }
  | { action: "delete"; id: number }
  | { action: "status"; service: string; status: Status | null }
  | ({ action: "add-site" } & SiteFields)
  | ({ action: "edit-site"; service: string } & SiteFields)
  | { action: "remove-site"; service: string }
  | { action: "move-site"; service: string; by: -1 | 1 }
  | ({ action: "save-settings" } & Settings)
  | ({ action: "add-recipient" } & Recipient)
  | { action: "remove-recipient"; email: string };

const SIGNED_OUT = "You're signed out. Reload the page to sign in again.";

/** Returns what went wrong, or null. `applyChange` validates the change itself. */
export async function saveChange(change: Change): Promise<string | null> {
  // Anyone can call this directly, so the page having checked isn't enough.
  const admin = await getAdmin();
  if (!admin) return SIGNED_OUT;

  const error = await applyChange(getCloudflareContext().env, change, Date.now());
  if (!error) {
    console.log(`${JSON.stringify(change)} by ${admin}`);
    refresh();
  }
  return error;
}

/** Checks a service once with these settings, without saving them. */
export async function tryService(site: SiteFields): Promise<{ working: boolean; message: string }> {
  if (!(await getAdmin())) return { working: false, message: SIGNED_OUT };
  return testSite(site);
}
