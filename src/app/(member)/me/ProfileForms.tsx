"use client";
import { useFormState } from "react-dom";
import { changePassword, updateProfile } from "./actions";
import SubmitButton from "@/components/SubmitButton";

type P = { fullName: string; gender: string | null; maritalStatus: string | null; address: string | null; dateOfBirth: string | null };

export function ProfileForm({ u }: { u: P }) {
  const [state, action] = useFormState(updateProfile, undefined);
  return (
    <form action={action} className="card">
      <h2>My details</h2>
      {state?.error && <div className="alert bad">{state.error}</div>}
      {state?.ok && <div className="alert ok">{state.ok}</div>}
      <div className="field"><label>Full name</label><input name="fullName" defaultValue={u.fullName} required /></div>
      <div className="grid2">
        <div className="field"><label>Gender</label><select name="gender" defaultValue={u.gender ?? ""}>
          <option value="">—</option><option>Male</option><option>Female</option></select></div>
        <div className="field"><label>Marital status</label><select name="maritalStatus" defaultValue={u.maritalStatus ?? ""}>
          <option value="">—</option><option>Single</option><option>Married</option><option>Widowed</option></select></div>
        <div className="field"><label>Date of birth</label><input type="date" name="dateOfBirth" defaultValue={u.dateOfBirth ?? ""} /></div>
        <div className="field"><label>Photo</label><input type="file" name="photo" accept="image/*" /></div>
      </div>
      <div className="field"><label>Home address</label><input name="address" defaultValue={u.address ?? ""} /></div>
      <SubmitButton className="btn">Save details</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useFormState(changePassword, undefined);
  return (
    <form action={action} className="card">
      <h2>Change password</h2>
      {state?.error && <div className="alert bad">{state.error}</div>}
      {state?.ok && <div className="alert ok">{state.ok}</div>}
      <div className="grid2">
        <div className="field"><label>Current password</label><input type="password" name="current" required /></div>
        <div className="field"><label>New password</label><input type="password" name="next" required /></div>
      </div>
      <SubmitButton className="btn ghost">Update password</SubmitButton>
    </form>
  );
}
