import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { logout } from "../actions";
import { getSettings } from "@/lib/settings";

export default async function Pending() {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.status === "ACTIVE") redirect("/home");
  const s = await getSettings();
  return (
    <div className="center stack">
      <h2>Thank you, {u.fullName.split(" ")[0]}!</h2>
      <p className="muted">Your account is waiting for approval by the church office. You will get full access once you are confirmed as a member.</p>
      {s.phone && <p className="small">Questions? Call <a href={`tel:${s.phone}`}>{s.phone}</a></p>}
      <form action={logout}><button className="btn ghost">Log out</button></form>
    </div>
  );
}
