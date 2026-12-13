const LAGOS = "Africa/Lagos";

/** Today's date in Lagos as YYYY-MM-DD. */
export const lagosToday = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: LAGOS, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export const thisMonth = () => lagosToday().slice(0, 7);

/** Format a YYYY-MM-DD (or Date) nicely, e.g. "Sunday, 14 December 2026". */
export function fmtDate(d: string | Date, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  const date = typeof d === "string" ? new Date(d + (d.length === 10 ? "T12:00:00Z" : "")) : d;
  return new Intl.DateTimeFormat("en-NG", { timeZone: LAGOS, ...opts }).format(date);
}
export const fmtShort = (d: string | Date) => fmtDate(d, { day: "numeric", month: "short", year: "numeric" });
export const fmtDateTime = (d: Date) => fmtDate(d, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const fmtMonth = (ym: string) => fmtDate(ym + "-15", { month: "long", year: "numeric" });

export const naira = (n: number | string) =>
  "₦" + Number(n).toLocaleString("en-NG", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** Turn a YouTube link into an embeddable URL (or null). */
export function youtubeEmbed(url?: string | null) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|\/live\/|\/embed\/|\/shorts\/)([\w-]{11})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  const ch = url.match(/channel\/(UC[\w-]{22})/);
  if (ch) return `https://www.youtube.com/embed/live_stream?channel=${ch[1]}`;
  return null;
}
export const youtubeThumb = (url?: string | null) => {
  const m = url?.match(/(?:youtu\.be\/|v=|\/live\/|\/embed\/|\/shorts\/)([\w-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null;
};

/** Plain text → paragraphs. */
export const paras = (t?: string | null) => (t ?? "").split(/\n\s*\n|\r\n\r\n/).map((p) => p.trim()).filter(Boolean);
