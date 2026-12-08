"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";
import { getSettings } from "@/lib/settings";

export type State = { error?: string; ok?: string } | undefined;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => str(fd, k) || null;
const color = (v: string, fb: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v : fb);

export async function saveSettings(_: State, fd: FormData): Promise<State> {
  const u = await requirePerm("manageSettings");
  const cur = await getSettings();
  const name = str(fd, "name");
  if (name.length < 3) return { error: "Church name is required" };
  const acct = str(fd, "accountNumber");
  if (acct && !/^\d{10}$/.test(acct)) return { error: "Account number must be 10 digits (NUBAN)" };
  const live = str(fd, "livestreamUrl");
  if (live && !/^https:\/\//.test(live)) return { error: "Livestream link must start with https://" };

  let logoUrl = fd.get("removeLogo") ? null : cur.logoUrl;
  try {
    logoUrl = (await saveUpload(fd.get("logo") as File, "branding", 2, ["image/png", "image/jpeg", "image/webp", "image/svg+xml"])) ?? logoUrl;
  } catch (e) { return { error: (e as Error).message }; }

  await db.update(schema.churchSettings).set({
    name, logoUrl,
    shortName: str(fd, "shortName") || name.split(" ")[0]!,
    tagline: str(fd, "tagline"),
    denomination: opt(fd, "denomination"),
    primaryColor: color(str(fd, "primaryColor"), cur.primaryColor),
    accentColor: color(str(fd, "accentColor"), cur.accentColor),
    address: opt(fd, "address"), phone: opt(fd, "phone"), email: opt(fd, "email"),
    seniorPastor: opt(fd, "seniorPastor"),
    serviceTimes: str(fd, "serviceTimes"),
    livestreamUrl: live || null,
    bankName: opt(fd, "bankName"), accountName: opt(fd, "accountName"), accountNumber: acct || null,
    requireApproval: fd.get("requireApproval") === "on",
    updatedAt: new Date(),
  }).where(eq(schema.churchSettings.id, 1));
  await audit(u.id, "settings.update");
  revalidatePath("/", "layout");
  return { ok: "Settings saved. Branding updates across the app immediately." };
}
