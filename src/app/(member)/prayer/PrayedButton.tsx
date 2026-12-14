"use client";
import { useState, useTransition } from "react";
import { prayedFor } from "./actions";

export default function PrayedButton({ id, count, done }: { id: string; count: number; done: boolean }) {
  const [n, setN] = useState(count), [d, setD] = useState(done), [pending, start] = useTransition();
  return (
    <button type="button" className={`btn sm ${d ? "ghost" : ""}`} disabled={d || pending}
      onClick={() => start(async () => { await prayedFor(id); setN((x) => x + 1); setD(true); })}>
      🙏 {d ? "Prayed" : "I prayed"} · {n}
    </button>
  );
}
