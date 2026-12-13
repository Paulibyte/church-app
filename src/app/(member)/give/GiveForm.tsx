"use client";
import { useState } from "react";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { submitPayment } from "./actions";

type Opt = { value: string; label: string; tithe: boolean };
export default function GiveForm({ options, months, defaultWhat, name, today }:
  { options: Opt[]; months: { value: string; label: string }[]; defaultWhat?: string; name: string; today: string }) {
  const [what, setWhat] = useState(defaultWhat ?? options[0]?.value ?? "");
  const tithe = options.find((o) => o.value === what)?.tithe;
  return (
    <ActionForm action={submitPayment} className="card">
      <h2>Record your giving</h2>
      <p className="muted small">After transferring to the church account, fill this form and upload your transfer receipt.</p>
      <div className="field"><label>Giving for</label>
        <select name="what" value={what} onChange={(e) => setWhat(e.target.value)} required>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
      <div className="grid2">
        <div className="field"><label>Amount (₦)</label><input name="amount" inputMode="decimal" placeholder="e.g. 25000" required /></div>
        {tithe && <div className="field"><label>Tithe for the month of</label>
          <select name="forMonth" defaultValue={months[0]?.value}>{months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></div>}
        <div className="field"><label>Name on the transfer</label><input name="senderName" defaultValue={name} /></div>
        <div className="field"><label>Date of transfer</label><input type="date" name="transferDate" defaultValue={today} max={today} /></div>
      </div>
      <div className="field"><label>Transfer receipt / screenshot (photo or PDF)</label><input type="file" name="slip" accept="image/*,application/pdf" required /></div>
      <div className="field"><label>Note (optional)</label><input name="note" maxLength={300} placeholder="e.g. Thanksgiving for my new job" /></div>
      <SubmitButton className="btn block" pendingText="Uploading…">Submit</SubmitButton>
    </ActionForm>
  );
}
