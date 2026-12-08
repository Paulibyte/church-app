import type { Settings } from "@/db";

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export default function Brand({ s, showName = true }: { s: Settings; showName?: boolean }) {
  return (
    <span className="brand">
      {s.logoUrl ? <img src={s.logoUrl} alt="" /> : <span className="mark">{initials(s.name)}</span>}
      {showName && <span>{s.shortName}</span>}
    </span>
  );
}
