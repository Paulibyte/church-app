"use client";
import { useFormState } from "react-dom";
import Link from "next/link";
import { login, register } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useFormState(login, undefined);
  return (
    <form action={action}>
      {notice && <div className="alert info">{notice}</div>}
      {state?.error && <div className="alert bad">{state.error}</div>}
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="field"><label>Phone number or email</label>
        <input name="identifier" autoComplete="username" placeholder="08031234567" required /></div>
      <div className="field"><label>Password</label>
        <input name="password" type="password" autoComplete="current-password" required /></div>
      <SubmitButton>Log in</SubmitButton>
      <p className="center small" style={{ marginTop: "1rem" }}>New here? <Link href="/register">Create your account</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useFormState(register, undefined);
  return (
    <form action={action}>
      {state?.error && <div className="alert bad">{state.error}</div>}
      <div className="field"><label>Full name</label><input name="fullName" autoComplete="name" required /></div>
      <div className="grid2">
        <div className="field"><label>Phone number</label>
          <input name="phone" type="tel" autoComplete="tel" placeholder="08031234567" required /></div>
        <div className="field"><label>Email (optional)</label><input name="email" type="email" autoComplete="email" /></div>
      </div>
      <div className="field"><label>Gender</label>
        <select name="gender" defaultValue=""><option value="" disabled>Select</option><option>Male</option><option>Female</option></select></div>
      <div className="grid2">
        <div className="field"><label>Password</label><input name="password" type="password" autoComplete="new-password" required /></div>
        <div className="field"><label>Confirm password</label><input name="confirm" type="password" autoComplete="new-password" required /></div>
      </div>
      <SubmitButton>Create account</SubmitButton>
      <p className="center small" style={{ marginTop: "1rem" }}>Already a member? <Link href="/login">Log in</Link></p>
    </form>
  );
}
