import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSettings();
  return Response.json({
    id: "/home", name: s.name, short_name: s.shortName, description: s.tagline,
    start_url: "/home", scope: "/", display: "standalone", orientation: "portrait",
    background_color: "#F7F5F2", theme_color: s.primaryColor,
    icons: [
      { src: "/app-icon/192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-icon/512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icon/512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }, { headers: { "Content-Type": "application/manifest+json" } });
}
