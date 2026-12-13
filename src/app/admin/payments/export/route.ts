import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { currentUser } from "@/lib/auth";
import { can } from "@/lib/roles";

const csv = (v: unknown) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export async function GET() {
  const u = await currentUser();
  if (!u || u.status !== "ACTIVE" || !can(u.role, "confirmPayments")) return new Response("Forbidden", { status: 403 });
  const p = schema.payments;
  const rows = await db.select({ pay: p, member: schema.users.fullName, phone: schema.users.phone, cat: schema.givingCategories.name, proj: schema.projects.title })
    .from(p).innerJoin(schema.users, eq(p.userId, schema.users.id))
    .leftJoin(schema.givingCategories, eq(p.categoryId, schema.givingCategories.id))
    .leftJoin(schema.projects, eq(p.projectId, schema.projects.id)).orderBy(desc(p.createdAt));
  const head = ["Submitted", "Member", "Phone", "Purpose", "Month", "Amount", "Status", "Receipt", "Sender", "Transfer date", "Confirmed at", "Note"];
  const body = rows.map(({ pay, member, phone, cat, proj }) => [pay.createdAt.toISOString(), member, phone, proj ? `Project: ${proj}` : cat,
    pay.forMonth, pay.amount, pay.status, pay.receiptNo, pay.senderName, pay.transferDate, pay.confirmedAt?.toISOString(), pay.note].map(csv).join(","));
  return new Response([head.join(","), ...body].join("\n"), {
    headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="church-giving-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
