"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const ITEMS = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/word", label: "Word", icon: "sun" },
  { href: "/bible", label: "Bible", icon: "book" },
  { href: "/give", label: "Give", icon: "gift" },
  { href: "/more", label: "More", icon: "grid" },
];
export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottomnav">
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} className={path.startsWith(i.href) ? "active" : ""}>
          <Icon name={i.icon} /><span>{i.label}</span>
        </Link>
      ))}
    </nav>
  );
}
