// Generated square icon (church initials on brand colour) used until a logo is uploaded.
import { getSettings } from "@/lib/settings";
import { initials } from "@/components/Brand";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSettings();
  const esc = (t: string) => t.replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="96" fill="${esc(s.primaryColor)}"/>
<path d="M256 96v120M206 146h100" stroke="${esc(s.accentColor)}" stroke-width="22" stroke-linecap="round"/>
<text x="256" y="380" text-anchor="middle" font-family="Georgia,serif" font-size="150" font-weight="700" fill="#fff">${esc(initials(s.name))}</text>
</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=300" } });
}
