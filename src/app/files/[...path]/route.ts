// Serves files saved by saveUpload(). In production Nginx can serve /files directly instead.
import { readFile, stat } from "fs/promises";
import path from "path";
import { uploadRoot } from "@/lib/uploads";

const TYPES: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml",
  pdf: "application/pdf", mp3: "audio/mpeg", m4a: "audio/mp4",
};

export async function GET(_: Request, { params }: { params: { path: string[] } }) {
  const root = uploadRoot();
  const full = path.resolve(root, ...params.path);
  if (!full.startsWith(root + path.sep)) return new Response("Not found", { status: 404 });
  // Payment slips are private (Stage 4 adds an authorised viewer).
  if (params.path[0] === "slips") return new Response("Forbidden", { status: 403 });
  try {
    await stat(full);
    const ext = full.split(".").pop()!.toLowerCase();
    return new Response(await readFile(full), {
      headers: {
        "Content-Type": TYPES[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
        ...(ext === "svg" ? { "Content-Security-Policy": "script-src 'none'" } : {}),
      },
    });
  } catch { return new Response("Not found", { status: 404 }); }
}
