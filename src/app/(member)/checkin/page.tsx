import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { checkIn } from "../events/actions";

export const metadata = { title: "Check in" };
export default function CheckIn({ searchParams }: { searchParams: { code?: string } }) {
  return (
    <div className="stack" style={{ maxWidth: 420, margin: "1rem auto" }}>
      <section className="hero center"><h1 className="serif">Service check-in</h1>
        <p className="muted" style={{ margin: 0 }}>Enter the code shown on the screen, or scan the QR code with your camera.</p></section>
      <ActionForm action={checkIn} className="card center">
        <input name="code" defaultValue={searchParams.code ?? ""} inputMode="numeric" maxLength={6} placeholder="000000"
          style={{ fontSize: "2rem", textAlign: "center", letterSpacing: ".4em", fontWeight: 800 }} required />
        <div style={{ height: "1rem" }} />
        <SubmitButton className="btn block">Check me in</SubmitButton>
      </ActionForm>
    </div>
  );
}
