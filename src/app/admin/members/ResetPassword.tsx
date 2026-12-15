"use client";
import { useFormState } from "react-dom";
import { resetPassword } from "./actions";

export default function ResetPassword({ id, name }: { id: string; name: string }) {
  const [state, action] = useFormState(resetPassword, {});
  if (state.temp) return <div className="alert ok small" style={{ margin: ".4rem 0 0" }}>
    New password for {name}: <strong style={{ fontSize: "1.1rem", letterSpacing: ".05em" }}>{state.temp}</strong><br />Give it to them privately. They can change it under My profile.</div>;
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(`Reset ${name}'s password? They will be logged out of all phones.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="btn ghost sm" style={{ marginTop: ".3rem" }}>Reset password</button>
      {state.error && <div className="small" style={{ color: "var(--bad)" }}>{state.error}</div>}
    </form>
  );
}
