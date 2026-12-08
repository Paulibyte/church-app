"use client";
import { useState } from "react";
import { useFormState } from "react-dom";
import { saveSettings } from "./actions";
import SubmitButton from "@/components/SubmitButton";
import type { Settings } from "@/db";

type FProps = { k: keyof Settings; label: string } & React.InputHTMLAttributes<HTMLInputElement>;
// Defined at module level so inputs keep their typed values when the form re-renders.
function Field({ s, k, label, ...rest }: FProps & { s: Settings }) {
  return (
    <div className="field"><label htmlFor={k}>{label}</label>
      <input id={k} name={k} defaultValue={(s[k] as string) ?? ""} {...rest} /></div>
  );
}

export default function SettingsForm({ s }: { s: Settings }) {
  const [state, action] = useFormState(saveSettings, undefined);
  const [primary, setPrimary] = useState(s.primaryColor);
  const [accent, setAccent] = useState(s.accentColor);
  return (
    <form action={action} className="stack">
      {state?.error && <div className="alert bad">{state.error}</div>}
      {state?.ok && <div className="alert ok">{state.ok}</div>}

      <section className="card">
        <h2>Identity</h2>
        <div className="grid2">
          <Field s={s} k="name" label="Church name" required />
          <Field s={s} k="shortName" label="Short name (app icon label)" maxLength={14} />
          <Field s={s} k="tagline" label="Tagline / vision" />
          <Field s={s} k="denomination" label="Denomination / mission (optional)" />
          <Field s={s} k="seniorPastor" label="Senior pastor" placeholder="Rev. Dr. …" />
        </div>
        <div className="row">
          {s.logoUrl && <img src={s.logoUrl} alt="Logo" style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover" }} />}
          <div className="grow field"><label>Logo (PNG/JPG/SVG, square, max 2MB)</label><input type="file" name="logo" accept="image/*" /></div>
          {s.logoUrl && <label className="row small"><input type="checkbox" name="removeLogo" /> Remove logo</label>}
        </div>
      </section>

      <section className="card">
        <h2>Colours</h2>
        <div className="grid2">
          <div className="field"><label>Primary colour</label><input type="color" name="primaryColor" value={primary} onChange={(e) => setPrimary(e.target.value)} /></div>
          <div className="field"><label>Accent colour</label><input type="color" name="accentColor" value={accent} onChange={(e) => setAccent(e.target.value)} /></div>
        </div>
        <div style={{ background: `linear-gradient(135deg, ${primary}, ${primary}cc)`, color: "#fff", borderRadius: 12, padding: "1rem" }}>
          <strong>Preview</strong> — header and buttons
          <span style={{ background: accent, color: "#1d1b20", borderRadius: 8, padding: ".3rem .7rem", marginLeft: ".75rem", fontWeight: 600 }}>Accent button</span>
        </div>
      </section>

      <section className="card">
        <h2>Contact & services</h2>
        <div className="grid2">
          <Field s={s} k="phone" label="Church phone" type="tel" />
          <Field s={s} k="email" label="Church email" type="email" />
        </div>
        <Field s={s} k="address" label="Address" />
        <div className="field"><label>Service times (one per line)</label>
          <textarea name="serviceTimes" rows={4} defaultValue={s.serviceTimes} /></div>
        <Field s={s} k="livestreamUrl" label="Livestream link (YouTube / Facebook)" type="url" placeholder="https://youtube.com/@yourchurch/live" />
      </section>

      <section className="card">
        <h2>Church bank account</h2>
        <p className="muted small">Shown to members when they pay tithes and donations by transfer.</p>
        <div className="grid2">
          <Field s={s} k="bankName" label="Bank" placeholder="e.g. Zenith Bank" />
          <Field s={s} k="accountNumber" label="Account number" inputMode="numeric" maxLength={10} />
          <Field s={s} k="accountName" label="Account name" />
        </div>
      </section>

      <section className="card">
        <h2>Membership</h2>
        <label className="row" style={{ fontWeight: 400 }}>
          <input type="checkbox" name="requireApproval" defaultChecked={s.requireApproval} />
          New sign-ups must be approved by the church office before they can use the app
        </label>
      </section>

      <SubmitButton className="btn" pendingText="Saving…">Save settings</SubmitButton>
    </form>
  );
}
