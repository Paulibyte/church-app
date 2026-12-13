"use client";
// Reads text aloud with the phone's built-in voices (works offline; no cost).
import { useEffect, useRef, useState } from "react";

export default function ReadAloud({ text, label = "Listen" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [supported, setSupported] = useState(false); // decided after mount to avoid hydration mismatch
  const queue = useRef<string[]>([]);

  useEffect(() => { setSupported("speechSynthesis" in window); }, []);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      const v = speechSynthesis.getVoices().filter((x) => x.lang.startsWith("en"));
      setVoices(v);
      const saved = localStorage.getItem("ra-voice");
      setVoice(saved && v.some((x) => x.name === saved) ? saved : (v.find((x) => /NG|GB|natural/i.test(x.lang + x.name)) ?? v[0])?.name ?? "");
    };
    load(); speechSynthesis.onvoiceschanged = load;
    const r = Number(localStorage.getItem("ra-rate")); if (r) setRate(r);
    return () => speechSynthesis.cancel();
  }, [supported]);

  if (!supported) return null;

  // Long text is spoken sentence-group by sentence-group (some phones stop after ~15s otherwise).
  const speakNext = () => {
    const chunk = queue.current.shift();
    if (!chunk) { setState("idle"); return; }
    const u = new SpeechSynthesisUtterance(chunk);
    const v = speechSynthesis.getVoices().find((x) => x.name === voice); if (v) u.voice = v;
    u.rate = rate; u.onend = speakNext; u.onerror = () => setState("idle");
    speechSynthesis.speak(u);
  };
  const play = () => {
    if (state === "paused") { speechSynthesis.resume(); setState("playing"); return; }
    speechSynthesis.cancel();
    queue.current = (text.match(/[^.!?;:]+[.!?;:]*\s*/g) ?? [text]).reduce<string[]>((acc, s) => {
      if (acc.length && acc[acc.length - 1]!.length + s.length < 220) acc[acc.length - 1] += s; else acc.push(s);
      return acc;
    }, []);
    setState("playing"); speakNext();
  };
  return (
    <div className="readaloud">
      {state === "playing"
        ? <button type="button" className="btn sm" onClick={() => { speechSynthesis.pause(); setState("paused"); }}>⏸ Pause</button>
        : <button type="button" className="btn sm" onClick={play}>▶ {state === "paused" ? "Resume" : label}</button>}
      {state !== "idle" && <button type="button" className="btn ghost sm" onClick={() => { queue.current = []; speechSynthesis.cancel(); setState("idle"); }}>⏹ Stop</button>}
      <details className="small"><summary className="muted">Voice</summary>
        <div className="row" style={{ marginTop: ".4rem" }}>
          <select value={voice} onChange={(e) => { setVoice(e.target.value); localStorage.setItem("ra-voice", e.target.value); }} style={{ width: "auto", maxWidth: 220 }}>
            {voices.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
          </select>
          <select value={rate} onChange={(e) => { setRate(Number(e.target.value)); localStorage.setItem("ra-rate", e.target.value); }} style={{ width: "auto" }}>
            {[0.75, 0.9, 1, 1.15, 1.3].map((r) => <option key={r} value={r}>{r}×</option>)}
          </select>
        </div>
      </details>
    </div>
  );
}
