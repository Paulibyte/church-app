import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { getSettings } from "./settings";
import { uploadRoot } from "./uploads";
import { initials } from "@/components/Brand";

const esc = (t: string) => t.replace(/[<>&"]/g, "");

/** Square app icon: church initials on the brand colour (used until a logo is uploaded). */
export async function iconSvg() {
  const s = await getSettings();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<rect width="512" height="512" fill="${esc(s.primaryColor)}"/>
<path d="M256 96v120M206 146h100" stroke="${esc(s.accentColor)}" stroke-width="22" stroke-linecap="round"/>
<text x="256" y="380" text-anchor="middle" font-family="DejaVu Serif,Georgia,serif" font-size="150" font-weight="700" fill="#fff">${esc(initials(s.name))}</text>
</svg>`;
}

/** PNG icon at the given size. Uses the uploaded logo (padded onto the brand colour) when there is one. */
export async function iconPng(size: number) {
  const s = await getSettings();
  if (s.logoUrl?.startsWith("/files/")) {
    try {
      const file = path.resolve(uploadRoot(), s.logoUrl.replace(/^\/files\//, ""));
      if (file.startsWith(uploadRoot() + path.sep)) {
        const inner = Math.round(size * 0.8); // safe zone for maskable icons
        const logo = await sharp(await readFile(file)).resize(inner, inner, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
        return sharp({ create: { width: size, height: size, channels: 4, background: s.primaryColor } })
          .composite([{ input: logo, gravity: "center" }]).png().toBuffer();
      }
    } catch { /* fall back to initials */ }
  }
  return sharp(Buffer.from(await iconSvg())).resize(size, size).png().toBuffer();
}
