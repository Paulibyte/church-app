import { RegisterForm } from "../AuthForms";
export const metadata = { title: "Join" };
export default function Page() {
  return <><h2>Join the family</h2><p className="muted small">Create your member account.</p><RegisterForm /></>;
}
