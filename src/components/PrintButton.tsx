"use client";
export default function PrintButton({ label = "Print / save as PDF" }: { label?: string }) {
  return <button className="btn ghost no-print" onClick={() => window.print()}>{label}</button>;
}
