// Private viewer for payment slips: only the member who uploaded it and finance staff.
import { readFile } from "fs/promises";
import path from "path";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { currentUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { uploadRoot } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const u = await currentUser();
  if (!u) return new Response("Unauthorised", { status: 401 });
  const [p] = await db.select().from(schema.payments).where(eq(schema.payments.id, params.id));
  if (!p?.slipUrl || (p.userId !== u.id && !can(u.role, "confirmPayments"))) return new Response("Not found", { status: 404 });
  const rel = p.slipUrl.replace(/^\/files\//, "");
  const full = path.resolve(uploadRoot(), rel);
  if (!full.startsWith(uploadRoot() + path.sep)) return new Response("Not found", { status: 404 });
  const ext = full.split(".").pop();
  const type = ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return new Response(await readFile(full), { headers: { "Content-Type": type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
