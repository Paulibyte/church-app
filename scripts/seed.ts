// Seeds defaults typical of a Nigerian Pentecostal church. Safe to run more than once.
// Optional: ADMIN_NAME, ADMIN_PHONE, ADMIN_PASSWORD create the first Super Admin.
import bcrypt from "bcryptjs";
import { db, schema } from "../src/db";
import { normalisePhone } from "../src/lib/phone";

async function main() {
  await db.insert(schema.churchSettings).values({ id: 1 }).onConflictDoNothing();

  await db.insert(schema.givingCategories).values([
    { name: "Tithe", type: "TITHE" },
    { name: "Offering", type: "OFFERING" },
    { name: "Thanksgiving", type: "OFFERING" },
    { name: "First Fruit", type: "OFFERING" },
    { name: "Seed / Vow", type: "OFFERING" },
    { name: "Welfare", type: "OTHER" },
    { name: "Missions & Evangelism", type: "OTHER" },
    { name: "Church Project", type: "PROJECT" },
  ]).onConflictDoNothing();

  await db.insert(schema.departments).values([
    "Choir", "Ushering", "Protocol", "Media & Technical", "Children Ministry", "Evangelism",
    "Prayer Band", "Sanctuary Keepers", "Welfare", "Men's Fellowship", "Women's Fellowship", "Youth Fellowship",
  ].map((name) => ({ name }))).onConflictDoNothing();

  await db.insert(schema.childClasses).values([
    { name: "Beginners", minAge: 2, maxAge: 5 },
    { name: "Primary", minAge: 6, maxAge: 9 },
    { name: "Juniors", minAge: 10, maxAge: 12 },
    { name: "Teens", minAge: 13, maxAge: 17 },
  ]).onConflictDoNothing();

  const phone = process.env.ADMIN_PHONE && normalisePhone(process.env.ADMIN_PHONE);
  if (phone && process.env.ADMIN_PASSWORD) {
    await db.insert(schema.users).values({
      fullName: process.env.ADMIN_NAME || "Church Admin", phone,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
      role: "SUPER_ADMIN", status: "ACTIVE",
    }).onConflictDoNothing();
    console.log("Super Admin ready:", phone);
  }
  console.log("Seed complete.");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
