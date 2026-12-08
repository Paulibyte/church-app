import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { can, ROLE_LABELS } from "@/lib/roles";
import Brand from "@/components/Brand";
import AdminNav from "@/components/AdminNav";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [u, s] = await Promise.all([requirePerm("adminArea"), getSettings()]);
  const r = u.role;
  const sections = [
    { title: "Overview", items: [
      { href: "/admin", label: "Dashboard", show: true },
      { href: "/admin/members", label: "Members", show: can(r, "manageMembers") },
    ]},
    { title: "Word", items: [
      { href: "/admin/devotions", label: "Devotions", stage: 2, show: can(r, "publishWord") },
      { href: "/admin/sermons", label: "Sermons & Live", stage: 2, show: can(r, "publishWord") },
    ]},
    { title: "Giving", items: [
      { href: "/admin/payments", label: "Confirm payments", stage: 4, show: can(r, "confirmPayments") },
      { href: "/admin/projects", label: "Church projects", stage: 4, show: can(r, "confirmPayments") },
    ]},
    { title: "Care", items: [
      { href: "/admin/chats", label: "Pastor's inbox", stage: 5, show: can(r, "pastoralChat") },
      { href: "/admin/prayer", label: "Prayer & testimonies", stage: 7, show: can(r, "moderate") },
    ]},
    { title: "Ministry", items: [
      { href: "/admin/kids", label: "Sunday school", stage: 6, show: can(r, "sundaySchool") },
      { href: "/admin/events", label: "Events & attendance", stage: 8, show: can(r, "attendance") },
      { href: "/admin/groups", label: "Departments & cells", stage: 9, show: can(r, "manageMembers") },
    ]},
    { title: "System", items: [
      { href: "/admin/settings", label: "Church settings", show: can(r, "manageSettings") },
    ]},
  ];
  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <Link href="/admin" style={{ color: "#fff", padding: 0 }}><Brand s={s} /></Link>
        <p className="small" style={{ opacity: .7, margin: ".6rem 0 0" }}>{u.fullName}<br />{ROLE_LABELS[r]}</p>
        <AdminNav sections={sections} />
        <div className="sect">App</div>
        <Link href="/home">← Member app</Link>
      </aside>
      <main className="container wide" style={{ width: "100%" }}>{children}</main>
    </div>
  );
}
