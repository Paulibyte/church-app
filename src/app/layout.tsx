import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: s.name, template: `%s · ${s.shortName}` },
    description: s.tagline,
    manifest: "/manifest.webmanifest",
    icons: { icon: "/app-icon", apple: "/app-icon" },
    appleWebApp: { capable: true, title: s.shortName, statusBarStyle: "black-translucent" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { themeColor: s.primaryColor, width: "device-width", initialScale: 1 };
}

const hex = (c: string, fb: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : fb);

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const style = { ["--primary" as string]: hex(s.primaryColor, "#5B2A86"), ["--accent" as string]: hex(s.accentColor, "#E0A526") };
  return (
    <html lang="en" style={style}>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{ __html:
          `if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'))}`+
          // Keep Chrome's install prompt so the Install button can show it later.
          `addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__installPrompt=e;dispatchEvent(new Event('installready'))});`+
          `addEventListener('appinstalled',()=>{window.__installPrompt=null;dispatchEvent(new Event('installdone'))});` }} />
      </body>
    </html>
  );
}
