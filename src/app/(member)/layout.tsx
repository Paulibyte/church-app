import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { can } from "@/lib/roles";
import Brand from "@/components/Brand";
import BottomNav from "@/components/BottomNav";
import Icon from "@/components/Icon";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  return (
    <>
      <header className="topbar"><div className="inner">
        <Link href="/home"><Brand s={s} /></Link><span className="grow" />
        {can(u.role, "adminArea") && <Link href="/admin" className="small">Admin</Link>}
        <Link href="/me" aria-label="My profile"><Icon name="user" /></Link>
      </div></header>
      <main className="container member-main">{children}</main>
      <BottomNav />
    </>
  );
}
