import { iconPng } from "@/lib/icon";
export const dynamic = "force-dynamic";
const SIZES = [192, 512];
export async function GET(_: Request, { params }: { params: { size: string } }) {
  const n = Number(params.size.replace(/\.png$/, ""));
  if (!SIZES.includes(n)) return new Response("Not found", { status: 404 });
  return new Response(await iconPng(n), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" } });
}
