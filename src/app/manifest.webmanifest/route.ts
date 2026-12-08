import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSettings();
  const icon = s.logoUrl ?? "/app-icon";
  return Response.json({
    name: s.name, short_name: s.shortName, description: s.tagline,
    start_url: "/home", scope: "/", display: "standalone", orientation: "portrait",
    background_color: "#F7F5F2", theme_color: s.primaryColor,
    icons: [
      { src: icon, sizes: "any", type: s.logoUrl?.endsWith(".png") ? "image/png" : "image/svg+xml", purpose: "any" },
      { src: "/app-icon", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  }, { headers: { "Content-Type": "application/manifest+json" } });
}
