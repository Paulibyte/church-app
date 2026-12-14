import "server-only";
import { and, desc, eq, inArray, or } from "drizzle-orm";
import { db, schema } from "@/db";
import type { User } from "@/db";

/** Announcements this member should see: whole church + their departments + their cell. */
export async function announcementsFor(u: User, limit = 20) {
  const depts = (await db.select({ id: schema.departmentMembers.departmentId }).from(schema.departmentMembers)
    .where(eq(schema.departmentMembers.userId, u.id))).map((d) => d.id);
  const A = schema.announcements;
  return db.select({ a: A, dept: schema.departments.name, cell: schema.cellGroups.name }).from(A)
    .leftJoin(schema.departments, eq(A.departmentId, schema.departments.id))
    .leftJoin(schema.cellGroups, eq(A.cellGroupId, schema.cellGroups.id))
    .where(or(eq(A.audience, "ALL"),
      depts.length ? and(eq(A.audience, "DEPARTMENT"), inArray(A.departmentId, depts)) : undefined,
      u.cellGroupId ? and(eq(A.audience, "CELL"), eq(A.cellGroupId, u.cellGroupId)) : undefined))
    .orderBy(desc(A.pinned), desc(A.publishedAt)).limit(limit);
}
