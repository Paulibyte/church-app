import { iconPng } from "@/lib/icon";
export const dynamic = "force-dynamic";
export async function GET() {
  return new Response(await iconPng(180), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" } });
}
