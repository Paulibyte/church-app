// Church App — full data model for all stages (Drizzle ORM, PostgreSQL).
// Stage 1 uses: churchSettings, users, departments, departmentMembers, cellGroups,
// givingCategories, auditLogs. Later stages switch on the rest without rewrites.
import {
  pgTable, pgEnum, text, integer, boolean, timestamp, date, numeric, jsonb,
  serial, primaryKey, uniqueIndex, index,
} from "drizzle-orm/pg-core";
import { createId } from "./id";

const id = () => text("id").primaryKey().$defaultFn(createId);
const created = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const roleEnum = pgEnum("role", [
  "SUPER_ADMIN", // full control, settings
  "PASTOR",      // devotions, sermons, chats, approvals
  "FINANCE",     // confirms payments, reports
  "MEDIA",       // sermons, livestream, announcements
  "TEACHER",     // children's Sunday school
  "LEADER",      // department / cell leader
  "MEMBER",
]);
export const userStatusEnum = pgEnum("user_status", ["PENDING", "ACTIVE", "SUSPENDED"]);
export const givingTypeEnum = pgEnum("giving_type", ["TITHE", "OFFERING", "PROJECT", "OTHER"]);
export const paymentStatusEnum = pgEnum("payment_status", ["PENDING", "CONFIRMED", "REJECTED"]);

// ---------- Branding & configuration (single row, id = 1) ----------
export const churchSettings = pgTable("church_settings", {
  id: integer("id").primaryKey().default(1),
  name: text("name").notNull().default("Grace Assembly"),
  shortName: text("short_name").notNull().default("Grace"),
  tagline: text("tagline").notNull().default("Raising a people of power and purpose"),
  denomination: text("denomination"),
  logoUrl: text("logo_url"),
  primaryColor: text("primary_color").notNull().default("#5B2A86"),
  accentColor: text("accent_color").notNull().default("#E0A526"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  seniorPastor: text("senior_pastor"),
  serviceTimes: text("service_times").notNull()
    .default("Sunday Service: 8:00am\nBible Study (Wed): 5:30pm\nNight Vigil (Last Fri): 10:00pm"),
  livestreamUrl: text("livestream_url"),
  bankName: text("bank_name"),
  accountName: text("account_name"),
  accountNumber: text("account_number"),
  requireApproval: boolean("require_approval").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// ---------- People ----------
export const cellGroups = pgTable("cell_groups", {
  id: id(),
  name: text("name").notNull().unique(),
  area: text("area"),
  meetingDay: text("meeting_day"),
  leaderId: text("leader_id"),
  createdAt: created(),
});

export const users = pgTable("users", {
  id: id(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull().unique(),
  email: text("email").unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("MEMBER"),
  status: userStatusEnum("status").notNull().default("PENDING"),
  gender: text("gender"),
  dateOfBirth: date("date_of_birth"),
  maritalStatus: text("marital_status"),
  address: text("address"),
  photoUrl: text("photo_url"),
  tokenVersion: integer("token_version").notNull().default(0),
  cellGroupId: text("cell_group_id").references(() => cellGroups.id, { onDelete: "set null" }),
  createdAt: created(),
});

export const departments = pgTable("departments", {
  id: id(),
  name: text("name").notNull().unique(),
  description: text("description"),
  leaderId: text("leader_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: created(),
});

export const departmentMembers = pgTable("department_members", {
  departmentId: text("department_id").notNull().references(() => departments.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title"), // e.g. "Choir Secretary"
  joinedAt: created(),
}, (t) => ({ pk: primaryKey({ columns: [t.departmentId, t.userId] }) }));

// ---------- Word: devotions, sermons, Bible ----------
export const devotions = pgTable("devotions", {
  id: id(),
  date: date("date").notNull().unique(),
  title: text("title").notNull(),
  scriptureRef: text("scripture_ref").notNull(),
  scriptureText: text("scripture_text"),
  body: text("body").notNull(),
  prayer: text("prayer"),
  confession: text("confession"),
  audioUrl: text("audio_url"),
  published: boolean("published").notNull().default(true),
  authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: created(),
});

export const sermons = pgTable("sermons", {
  id: id(),
  title: text("title").notNull(),
  preacher: text("preacher").notNull(),
  preachedOn: date("preached_on").notNull(),
  series: text("series"),
  scriptureRef: text("scripture_ref"),
  summary: text("summary"),
  audioUrl: text("audio_url"),
  videoUrl: text("video_url"),
  published: boolean("published").notNull().default(true),
  createdAt: created(),
});

export const bibleVerses = pgTable("bible_verses", {
  id: serial("id").primaryKey(),
  version: text("version").notNull(), // "KJV" | "WEB"
  bookIndex: integer("book_index").notNull(), // 1..66
  book: text("book").notNull(),
  chapter: integer("chapter").notNull(),
  verse: integer("verse").notNull(),
  text: text("text").notNull(),
}, (t) => ({
  uq: uniqueIndex("bible_uq").on(t.version, t.bookIndex, t.chapter, t.verse),
  ch: index("bible_ch").on(t.version, t.bookIndex, t.chapter),
}));

// ---------- Giving ----------
export const givingCategories = pgTable("giving_categories", {
  id: id(),
  name: text("name").notNull().unique(),
  type: givingTypeEnum("type").notNull(),
  active: boolean("active").notNull().default(true),
});

export const projects = pgTable("projects", {
  id: id(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  targetAmount: numeric("target_amount", { precision: 14, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  deadline: date("deadline"),
  status: text("status").notNull().default("ACTIVE"), // ACTIVE | COMPLETED | PAUSED
  createdAt: created(),
});

export const payments = pgTable("payments", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "restrict" }),
  categoryId: text("category_id").references(() => givingCategories.id),
  projectId: text("project_id").references(() => projects.id),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  forMonth: text("for_month"), // "2026-12" for tithes
  slipUrl: text("slip_url"),
  senderName: text("sender_name"),
  transferDate: date("transfer_date"),
  note: text("note"),
  status: paymentStatusEnum("status").notNull().default("PENDING"),
  rejectReason: text("reject_reason"),
  confirmedById: text("confirmed_by_id").references(() => users.id),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  receiptNo: text("receipt_no").unique(),
  createdAt: created(),
}, (t) => ({ byUser: index("payments_user_status").on(t.userId, t.status) }));

// ---------- Chat with Pastor ----------
export const chatThreads = pgTable("chat_threads", {
  id: id(),
  memberId: text("member_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  pastorId: text("pastor_id").references(() => users.id, { onDelete: "set null" }),
  topic: text("topic").notNull(), // Counselling, Prayer, Marriage, Deliverance, General
  subject: text("subject").notNull(),
  status: text("status").notNull().default("OPEN"),
  lastMessageAt: timestamp("last_message_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: created(),
});

export const chatMessages = pgTable("chat_messages", {
  id: id(),
  threadId: text("thread_id").notNull().references(() => chatThreads.id, { onDelete: "cascade" }),
  senderId: text("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: created(),
}, (t) => ({ byThread: index("chat_thread_time").on(t.threadId, t.createdAt) }));

// ---------- Children's Sunday School ----------
export const childClasses = pgTable("child_classes", {
  id: id(),
  name: text("name").notNull().unique(), // Beginners, Primary, Juniors, Teens
  minAge: integer("min_age").notNull(),
  maxAge: integer("max_age").notNull(),
  teacherId: text("teacher_id").references(() => users.id, { onDelete: "set null" }),
});

export const children = pgTable("children", {
  id: id(),
  parentId: text("parent_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  classId: text("class_id").references(() => childClasses.id, { onDelete: "set null" }),
});

export const lessons = pgTable("lessons", {
  id: id(),
  classId: text("class_id").references(() => childClasses.id, { onDelete: "set null" }),
  lessonDate: date("lesson_date").notNull(),
  title: text("title").notNull(),
  memoryVerse: text("memory_verse").notNull(),
  bibleText: text("bible_text").notNull(),
  story: text("story").notNull(),
  application: text("application"),
  activity: text("activity"),
  videoUrl: text("video_url"),
  audioUrl: text("audio_url"),
  quiz: jsonb("quiz"), // [{q, options[], answer}]
  published: boolean("published").notNull().default(true),
});

export const lessonProgress = pgTable("lesson_progress", {
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  lessonId: text("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  score: integer("score"),
  completedAt: created(),
}, (t) => ({ pk: primaryKey({ columns: [t.childId, t.lessonId] }) }));

// ---------- Prayer & testimonies ----------
export const prayerRequests = pgTable("prayer_requests", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  anonymous: boolean("anonymous").notNull().default(false),
  isPublic: boolean("is_public").notNull().default(false), // shown on prayer wall
  status: text("status").notNull().default("OPEN"), // OPEN | ANSWERED | ARCHIVED
  prayedCount: integer("prayed_count").notNull().default(0),
  createdAt: created(),
});

// One row per member who tapped "I prayed" (keeps the count honest).
export const prayerPrayed = pgTable("prayer_prayed", {
  requestId: text("request_id").notNull().references(() => prayerRequests.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: created(),
}, (t) => ({ pk: primaryKey({ columns: [t.requestId, t.userId] }) }));

export const testimonies = pgTable("testimonies", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("PENDING"), // PENDING | APPROVED | REJECTED
  createdAt: created(),
});

// ---------- Events, programmes & attendance ----------
export const events = pgTable("events", {
  id: id(),
  title: text("title").notNull(),
  type: text("type").notNull().default("PROGRAMME"), // SERVICE | CRUSADE | VIGIL | CONVENTION | PROGRAMME
  description: text("description"),
  venue: text("venue"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  imageUrl: text("image_url"),
  rsvpEnabled: boolean("rsvp_enabled").notNull().default(false),
  createdAt: created(),
});

export const eventRsvps = pgTable("event_rsvps", {
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  guests: integer("guests").notNull().default(0),
  createdAt: created(),
}, (t) => ({ pk: primaryKey({ columns: [t.eventId, t.userId] }) }));

export const attendanceSessions = pgTable("attendance_sessions", {
  id: id(),
  title: text("title").notNull(), // "Sunday Service 7 Dec 2026"
  heldOn: date("held_on").notNull(),
  eventId: text("event_id").references(() => events.id, { onDelete: "set null" }),
  checkinCode: text("checkin_code").notNull().unique(),
  open: boolean("open").notNull().default(true),
  firstTimers: integer("first_timers").notNull().default(0),
  headcount: integer("headcount"),
});

export const attendance = pgTable("attendance", {
  sessionId: text("session_id").notNull().references(() => attendanceSessions.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  method: text("method").notNull().default("SELF"), // SELF | USHER
  checkedAt: created(),
}, (t) => ({ pk: primaryKey({ columns: [t.sessionId, t.userId] }) }));

// ---------- Announcements & audit ----------
export const announcements = pgTable("announcements", {
  id: id(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  audience: text("audience").notNull().default("ALL"), // ALL | DEPARTMENT | CELL
  departmentId: text("department_id").references(() => departments.id, { onDelete: "cascade" }),
  cellGroupId: text("cell_group_id").references(() => cellGroups.id, { onDelete: "cascade" }),
  pinned: boolean("pinned").notNull().default(false),
  authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
  publishedAt: created(),
});

export const auditLogs = pgTable("audit_logs", {
  id: id(),
  actorId: text("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  target: text("target"),
  meta: jsonb("meta"),
  createdAt: created(),
});

export type User = typeof users.$inferSelect;
export type Settings = typeof churchSettings.$inferSelect;
export type Role = (typeof roleEnum.enumValues)[number];
