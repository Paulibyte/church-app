"use client";
import { useRef } from "react";
import { useFormState } from "react-dom";
import { sendMessage } from "@/lib/chat";
import SubmitButton from "./SubmitButton";

export default function ChatReply({ threadId }: { threadId: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action] = useFormState(async (s: unknown, fd: FormData) => {
    const r = await sendMessage(undefined, fd); if (!r?.error) ref.current?.reset(); return r;
  }, undefined);
  return (
    <form ref={ref} action={action} className="card" style={{ position: "sticky", bottom: 76, marginTop: "1rem" }}>
      {state?.error && <div className="alert bad">{state.error}</div>}
      <input type="hidden" name="threadId" value={threadId} />
      <div className="row" style={{ alignItems: "flex-end" }}>
        <textarea name="body" rows={2} placeholder="Type your message…" style={{ flex: 1 }} required />
        <SubmitButton className="btn" pendingText="…">Send</SubmitButton>
      </div>
    </form>
  );
}
