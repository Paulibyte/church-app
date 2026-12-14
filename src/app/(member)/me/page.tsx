import { requireUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/roles";
import { logout } from "@/app/(auth)/actions";
import { PasswordForm, ProfileForm } from "./ProfileForms";
import { initials } from "@/components/Brand";
import InstallApp from "@/components/InstallApp";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "My profile" };

export default async function Me() {
  const [u, s] = await Promise.all([requireUser(), getSettings()]);
  return (
    <div className="stack">
      <div className="card row">
        {u.photoUrl
          ? <img src={u.photoUrl} alt="" style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover" }} />
          : <span style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--primary-soft)", color: "var(--primary)", display: "grid", placeItems: "center", fontWeight: 800, fontSize: "1.3rem" }}>{initials(u.fullName)}</span>}
        <div className="grow"><h2 style={{ margin: 0 }}>{u.fullName}</h2>
          <p className="muted small" style={{ margin: 0 }}>{u.phone}{u.email ? ` · ${u.email}` : ""}</p>
          <span className="pill">{ROLE_LABELS[u.role]}</span></div>
      </div>
      <InstallApp appName={s.shortName} />
      <ProfileForm u={u} />
      <PasswordForm />
      <form action={logout}><button className="btn danger block">Log out</button></form>
    </div>
  );
}
