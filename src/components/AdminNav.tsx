"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; stage?: number; show: boolean };
export default function AdminNav({ sections }: { sections: { title: string; items: Item[] }[] }) {
  const path = usePathname();
  return (
    <nav>
      {sections.map((sec) => {
        const items = sec.items.filter((i) => i.show);
        if (!items.length) return null;
        return (
          <div key={sec.title}>
            <div className="sect">{sec.title}</div>
            {items.map((i) => i.stage
              ? <a key={i.href} className="later">{i.label} · S{i.stage}</a>
              : <Link key={i.href} href={i.href} className={path === i.href ? "active" : ""}>{i.label}</Link>)}
          </div>
        );
      })}
    </nav>
  );
}
