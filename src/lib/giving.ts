import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

/** Confirmed totals per project id. */
export async function projectTotals() {
  const p = schema.payments;
  const rows = await db.select({ id: p.projectId, total: sql<string>`coalesce(sum(${p.amount}),0)`, givers: sql<number>`count(distinct ${p.userId})::int` })
    .from(p).where(and(eq(p.status, "CONFIRMED"), sql`${p.projectId} is not null`)).groupBy(p.projectId);
  return new Map(rows.map((r) => [r.id!, { total: Number(r.total), givers: r.givers }]));
}

/** Last 12 months as {value:"2026-12", label:"December 2026"}, newest first. */
export function recentMonths(n = 12, from = new Date()) {
  const out: { value: string; label: string }[] = [];
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, 15));
  for (let i = 0; i < n; i++) {
    d.setUTCMonth(d.getUTCMonth() - 1);
    out.push({ value: d.toISOString().slice(0, 7), label: d.toLocaleDateString("en-NG", { month: "long", year: "numeric", timeZone: "UTC" }) });
  }
  return out;
}
