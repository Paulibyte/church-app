export const BOOKS = ["Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra","Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes","Song of Solomon","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi","Matthew","Mark","Luke","John","Acts","Romans","1 Corinthians","2 Corinthians","Galatians","Ephesians","Philippians","Colossians","1 Thessalonians","2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon","Hebrews","James","1 Peter","2 Peter","1 John","2 John","3 John","Jude","Revelation"];

export const CHAPTERS = [50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];

export const VERSIONS = {
  KJV: { name: "King James Version", short: "KJV" },
  WEB: { name: "World English Bible", short: "WEB" },
} as const;
export type Version = keyof typeof VERSIONS;
export const isVersion = (v: string): v is Version => v in VERSIONS;

export const slug = (book: string) => book.toLowerCase().replace(/\s+/g, "-");
export const bookFromSlug = (s: string) => BOOKS.findIndex((b) => slug(b) === s.toLowerCase()) + 1; // 0 = not found

const ALIASES: Record<string, string> = { psalm: "Psalms", ps: "Psalms", song: "Song of Solomon", songs: "Song of Solomon",
  "song of songs": "Song of Solomon", rev: "Revelation", revelations: "Revelation", gen: "Genesis", matt: "Matthew", mt: "Matthew",
  rom: "Romans", heb: "Hebrews", phil: "Philippians", eph: "Ephesians", gal: "Galatians", col: "Colossians", jas: "James", prov: "Proverbs", isa: "Isaiah", jer: "Jeremiah" };

/** Parses "John 3:16-18", "Ps 23", "1 Cor 13:4". Returns null if not understood. */
export function parseRef(ref: string) {
  const m = ref.trim().match(/^((?:[1-3]\s*)?[a-z][a-z .]*?)\s*(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/i);
  if (!m) return null;
  const raw = m[1]!.replace(/\./g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const name = ALIASES[raw] ?? BOOKS.find((b) => b.toLowerCase() === raw) ?? BOOKS.find((b) => b.toLowerCase().startsWith(raw));
  if (!name) return null;
  const bookIndex = BOOKS.indexOf(name) + 1;
  const chapter = Number(m[2]);
  if (chapter < 1 || chapter > CHAPTERS[bookIndex - 1]!) return null;
  const from = m[3] ? Number(m[3]) : null;
  const to = m[4] ? Number(m[4]) : from;
  return { book: name, bookIndex, chapter, from, to };
}
