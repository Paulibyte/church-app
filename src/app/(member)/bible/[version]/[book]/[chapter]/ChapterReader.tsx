"use client";
import { useEffect, useState } from "react";
import ReadAloud from "@/components/ReadAloud";

type V = { n: number; t: string };
// KJV marks translators' added words with [brackets]; show them in italics like printed Bibles.
const render = (t: string) => t.split(/(\[[^\]]*\])/).map((p, i) => p.startsWith("[") ? <i key={i}>{p.slice(1, -1)}</i> : p);
const plain = (t: string) => t.replace(/[[\]]/g, "");

export default function ChapterReader({ title, version, versionName, path, verses }:
  { title: string; version: string; versionName: string; path: string; verses: V[] }) {
  const [size, setSize] = useState(19);
  const [sel, setSel] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    document.cookie = `bible-last=${path}; path=/; max-age=31536000; samesite=lax`;
    const s = Number(localStorage.getItem("bible-size")); if (s) setSize(s);
  }, [path]);
  const font = (d: number) => { const s = Math.min(28, Math.max(14, size + d)); setSize(s); localStorage.setItem("bible-size", String(s)); };
  const toggle = (n: number) => setSel((x) => x.includes(n) ? x.filter((y) => y !== n) : [...x, n].sort((a, b) => a - b));
  const shareText = () => {
    const vs = verses.filter((v) => sel.includes(v.n));
    const range = sel.length === 1 ? `${sel[0]}` : `${sel[0]}-${sel[sel.length - 1]}`;
    return `${vs.map((v) => plain(v.t)).join(" ")}\n— ${title}:${range} (${version})`;
  };
  const copy = async () => {
    const t = shareText();
    if (navigator.share) { try { await navigator.share({ text: t }); setSel([]); return; } catch { /* fall back */ } }
    await navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1500); setSel([]);
  };
  return (
    <article className="card">
      <h1 className="serif" style={{ marginBottom: 0 }}>{title}</h1>
      <p className="muted small">{versionName}</p>
      <div className="row between">
        <ReadAloud text={`${title}. ` + verses.map((v) => plain(v.t)).join(" ")} label="Listen" />
        <div className="row" style={{ gap: ".3rem" }}>
          <button type="button" className="btn ghost sm" onClick={() => font(-1)} aria-label="Smaller text">A−</button>
          <button type="button" className="btn ghost sm" onClick={() => font(1)} aria-label="Larger text">A+</button>
        </div>
      </div>
      <p className="muted small">Tap a verse to select it, then share or copy.</p>
      <div className="bible-text" style={{ fontSize: size }}>
        {verses.map((v) => (
          <span key={v.n} className={`v${sel.includes(v.n) ? " sel" : ""}`} onClick={() => toggle(v.n)}>
            <sup>{v.n}</sup>{render(v.t)}{" "}
          </span>
        ))}
      </div>
      {sel.length > 0 && <div className="sticky-actions">
        <div className="row" style={{ background: "var(--card)", padding: ".5rem", borderRadius: 14 }}>
          <button className="btn sm" onClick={copy}>{copied ? "Copied ✔" : `Share ${sel.length} verse${sel.length > 1 ? "s" : ""}`}</button>
          <button className="btn ghost sm" onClick={() => setSel([])}>Clear</button>
        </div>
      </div>}
    </article>
  );
}
