import Link from "next/link";
import ModuleTiles from "@/components/ModuleTiles";
import InstallApp from "@/components/InstallApp";
import { getSettings } from "@/lib/settings";
import { logout } from "@/app/(auth)/actions";

export const metadata = { title: "Menu" };
export default async function More() {
  const s = await getSettings();
  return (
    <div className="stack">
      <h1>Menu</h1>
      <InstallApp appName={s.shortName} />
      <ModuleTiles />
      <Link href="/guide" className="card row between" style={{ color: "var(--ink)" }}>
        <span className="row" style={{ flexWrap: "nowrap" }}><span style={{ fontSize: "1.5rem" }}>📘</span>
          <span><strong>User guide</strong><br /><span className="muted small">How to use every feature of the app</span></span></span><span>→</span></Link>
      <div className="card row between"><Link href="/me">My profile</Link>
        <form action={logout}><button className="btn ghost sm">Log out</button></form></div>
    </div>
  );
}
