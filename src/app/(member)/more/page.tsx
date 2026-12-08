import Link from "next/link";
import ModuleTiles from "@/components/ModuleTiles";
import { logout } from "@/app/(auth)/actions";
export default function More() {
  return (
    <div className="stack">
      <h1>More</h1>
      <ModuleTiles />
      <div className="card row between"><Link href="/me">My profile</Link>
        <form action={logout}><button className="btn ghost sm">Log out</button></form></div>
    </div>
  );
}
