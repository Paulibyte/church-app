import { requireUser } from "@/lib/auth";
import { announcementsFor } from "@/lib/announcements";
import AnnouncementCard from "@/components/AnnouncementCard";

export const metadata = { title: "Announcements" };
export default async function Announcements() {
  const u = await requireUser();
  const list = await announcementsFor(u, 60);
  return <div className="stack"><h1>Announcements</h1>{list.map((r) => <AnnouncementCard key={r.a.id} r={r} />)}
    {!list.length && <p className="muted center">No announcements yet.</p>}</div>;
}
