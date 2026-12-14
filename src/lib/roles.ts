import type { Role } from "@/db/schema";

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  PASTOR: "Pastor",
  FINANCE: "Finance Officer",
  MEDIA: "Media Team",
  TEACHER: "Sunday School Teacher",
  LEADER: "Dept / Cell Leader",
  MEMBER: "Member",
};

/** What each permission needs. SUPER_ADMIN always passes. */
export const PERMS = {
  manageSettings: ["SUPER_ADMIN"],
  manageMembers: ["SUPER_ADMIN", "PASTOR"],
  manageRoles: ["SUPER_ADMIN"],
  publishWord: ["SUPER_ADMIN", "PASTOR", "MEDIA"],
  confirmPayments: ["SUPER_ADMIN", "FINANCE"],
  pastoralChat: ["SUPER_ADMIN", "PASTOR"],
  sundaySchool: ["SUPER_ADMIN", "PASTOR", "TEACHER"],
  moderate: ["SUPER_ADMIN", "PASTOR", "MEDIA"],
  attendance: ["SUPER_ADMIN", "PASTOR", "LEADER"],
  announce: ["SUPER_ADMIN", "PASTOR", "MEDIA", "LEADER"],
  adminArea: ["SUPER_ADMIN", "PASTOR", "FINANCE", "MEDIA", "TEACHER", "LEADER"],
} satisfies Record<string, Role[]>;

export type Perm = keyof typeof PERMS;
export const can = (role: Role, perm: Perm) =>
  role === "SUPER_ADMIN" || (PERMS[perm] as Role[]).includes(role);
