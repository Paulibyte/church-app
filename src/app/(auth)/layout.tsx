import Link from "next/link";
import { getSettings } from "@/lib/settings";
import Brand from "@/components/Brand";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  // Already signed in with a valid session? Skip login/register (but not the pending page).
  const path = headers().get("x-pathname") ?? "";
  if (path === "/login" || path === "/register") {
    const u = await currentUser();
    if (u && u.status === "ACTIVE") redirect("/home");
  }
  return (
    <main className="container" style={{ maxWidth: 460, paddingTop: "2.5rem" }}>
      <div className="center" style={{ marginBottom: "1.25rem" }}>
        <Link href="/" style={{ color: "var(--primary)", display: "inline-block", transform: "scale(1.4)", marginBottom: ".75rem" }}>
          <Brand s={s} showName={false} />
        </Link>
        <h1 className="serif">{s.name}</h1>
        <p className="muted small">{s.tagline}</p>
      </div>
      <div className="card">{children}</div>
    </main>
  );
}
