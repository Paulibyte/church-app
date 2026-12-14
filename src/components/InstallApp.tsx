"use client";
// "Install app" option: Android/desktop Chrome get the real install prompt;
// iPhone/iPad (Safari has no prompt) and other browsers get short instructions.
import { useEffect, useState } from "react";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
declare global { interface Window { __installPrompt?: BIP | null } }

export default function InstallApp({ appName, variant = "card" }: { appName: string; variant?: "card" | "button" }) {
  const [mode, setMode] = useState<"hidden" | "prompt" | "ios" | "manual" | "installed">("hidden");
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone;
    if (standalone) { setMode("installed"); return; }
    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const pick = () => setMode(window.__installPrompt ? "prompt" : ios ? "ios" : "manual");
    pick();
    const done = () => setMode("installed");
    addEventListener("installready", pick); addEventListener("installdone", done);
    return () => { removeEventListener("installready", pick); removeEventListener("installdone", done); };
  }, []);

  if (mode === "hidden") return null;
  if (mode === "installed") return variant === "card"
    ? <div className="card row"><span className="pill ok">✔</span><span className="small">{appName} is installed on this device.</span></div> : null;

  const install = async () => {
    const p = window.__installPrompt;
    if (!p) { setHelp(true); return; }
    await p.prompt();
    const { outcome } = await p.userChoice;
    window.__installPrompt = null;
    if (outcome === "accepted") setMode("installed"); else setMode("manual");
  };

  const steps = mode === "ios"
    ? ["Open this page in Safari.", "Tap the Share button (the square with an arrow ↑) at the bottom of the screen.", "Scroll down and tap “Add to Home Screen”.", "Tap “Add”. The app icon will appear on your home screen."]
    : ["Tap your browser's menu (⋮ at the top right in Chrome).", "Tap “Install app” or “Add to Home screen”.", "Tap “Install”. The app icon will appear on your home screen."];

  const button = <button type="button" className={variant === "card" ? "btn accent" : "btn ghost sm"} onClick={mode === "prompt" ? install : () => setHelp(true)}>
    ⬇ Install app</button>;

  return (
    <>
      {variant === "card" ? (
        <div className="card row between" style={{ background: "var(--primary-soft)" }}>
          <div className="grow" style={{ minWidth: 180 }}><strong>Install the {appName} app</strong>
            <div className="muted small">Open it from your home screen like any other app, even when the network is poor.</div></div>
          {button}
        </div>
      ) : button}
      {help && (
        <div role="dialog" aria-modal="true" onClick={() => setHelp(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 50, display: "grid", placeItems: "end center", padding: "1rem" }}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, marginBottom: "env(safe-area-inset-bottom)" }}>
            <h2>Install {appName}</h2>
            <ol style={{ paddingLeft: "1.2rem", margin: "0 0 1rem" }}>{steps.map((s) => <li key={s} style={{ marginBottom: ".4rem" }}>{s}</li>)}</ol>
            <button className="btn block" onClick={() => setHelp(false)}>Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
