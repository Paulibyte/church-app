/** Normalise Nigerian phone numbers to +234XXXXXXXXXX. */
export function normalisePhone(raw: string) {
  const d = raw.replace(/\D/g, "");
  if (d.startsWith("234") && d.length === 13) return "+" + d;
  if (d.startsWith("0") && d.length === 11) return "+234" + d.slice(1);
  if (d.length === 10) return "+234" + d;
  return null;
}
