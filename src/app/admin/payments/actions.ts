"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { createId } from "@/db/id";
import { audit, requirePerm } from "@/lib/auth";

export async function confirmPayment(fd: FormData) {
  const u = await requirePerm("confirmPayments");
  const id = String(fd.get("id"));
  const amount = Number(String(fd.get("amount") ?? "").replace(/[,₦\s]/g, ""));
  const receiptNo = `RC${new Date().getFullYear()}-${createId().slice(0, 6).toUpperCase().replace(/[-_]/g, "X")}`;
  await db.update(schema.payments).set({
    status: "CONFIRMED", confirmedById: u.id, confirmedAt: new Date(), receiptNo, rejectReason: null,
    ...(Number.isFinite(amount) && amount > 0 ? { amount: amount.toFixed(2) } : {}), // finance may correct the amount to what arrived
  }).where(and(eq(schema.payments.id, id), eq(schema.payments.status, "PENDING")));
  await audit(u.id, "payment.confirm", id, { amount });
  revalidatePath("/admin/payments");
}

export async function rejectPayment(fd: FormData) {
  const u = await requirePerm("confirmPayments");
  const id = String(fd.get("id"));
  const reason = String(fd.get("reason") ?? "").trim() || "Transfer not found in the church account";
  await db.update(schema.payments).set({ status: "REJECTED", rejectReason: reason, confirmedById: u.id, confirmedAt: new Date() })
    .where(and(eq(schema.payments.id, id), eq(schema.payments.status, "PENDING")));
  await audit(u.id, "payment.reject", id, { reason });
  revalidatePath("/admin/payments");
}
