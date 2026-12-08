import Link from "next/link";
import Icon from "./Icon";
import { MODULES, CURRENT_STAGE } from "@/lib/modules";

export default function ModuleTiles() {
  return (
    <div className="tiles">
      {MODULES.map((m) => (
        <Link key={m.href} href={m.stage <= CURRENT_STAGE ? m.href : "#"} className="tile"
          aria-disabled={m.stage > CURRENT_STAGE}>
          {m.stage > CURRENT_STAGE && <span className="soon">SOON</span>}
          <span className="ic"><Icon name={m.icon} /></span>{m.label}
        </Link>
      ))}
    </div>
  );
}
