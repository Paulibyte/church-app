import { LoginForm } from "../AuthForms";
export const metadata = { title: "Log in" };
export default function Page({ searchParams }: { searchParams: { next?: string; e?: string } }) {
  const notice = searchParams.e === "suspended" ? "Your account is suspended. Please contact the church office." : undefined;
  return <><h2>Welcome back</h2><LoginForm next={searchParams.next} notice={notice} /></>;
}
