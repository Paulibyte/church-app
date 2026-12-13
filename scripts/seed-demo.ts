// Optional sample content so a new church sees how the app works. Edit or delete it from Admin.
// Run: npm run seed:demo
import { eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { passage } from "../src/lib/bible-core";
import { lagosToday } from "../src/lib/format";

const day = (offset: number) => { const d = new Date(lagosToday() + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + offset); return d.toISOString().slice(0, 10); };

const DEVOTIONS = [
  { title: "Faith That Speaks", ref: "Mark 11:22-24",
    body: "Faith is not silent. When Jesus cursed the fig tree, He showed His disciples that the words of a believer carry the authority of heaven when they agree with the will of God.\n\nMany of us pray about our mountains, but we rarely speak to them. Today, identify one mountain in your life — sickness, debt, delay or fear — and speak the Word of God over it. Do not merely describe your problem to God; describe your God to your problem.\n\nRemember, faith is not denying that the mountain exists. It is declaring that the mountain must move.",
    prayer: "Father, I receive grace to speak Your Word with boldness. Every mountain standing against my destiny, be removed in Jesus' name.",
    confession: "I have the God-kind of faith. I speak, and things change. Mountains move at my word in Jesus' name." },
  { title: "Rest in His Presence", ref: "Psalms 23:1-3",
    body: "The Lord is not only our Provider; He is our Shepherd. A shepherd does not just feed the sheep — he leads them, protects them and makes them lie down.\n\nIn a busy and anxious world, God still leads His people beside still waters. Rest is not laziness; it is trust. Take time today to be still before God, and let Him restore your soul.",
    prayer: "Lord, lead me today. Restore my soul and order my steps in righteousness.",
    confession: "The Lord is my Shepherd. I shall not lack any good thing." },
  { title: "Strength for Today", ref: "Isaiah 40:29-31",
    body: "God gives power to the faint. When your strength is finished, His strength begins. Waiting on the Lord is not wasted time — it is exchange time, when you trade your weakness for His might.\n\nWhatever you face this week, wait on the Lord in prayer and in His Word. You will mount up with wings as eagles.",
    prayer: "Father, renew my strength. Let me rise above every challenge like an eagle.",
    confession: "I will run and not be weary; I will walk and not faint." },
];

async function main() {
  for (const [i, d] of DEVOTIONS.entries()) {
    const date = day(-i);
    const exists = await db.select({ id: schema.devotions.id }).from(schema.devotions).where(eq(schema.devotions.date, date));
    if (exists.length) continue;
    await db.insert(schema.devotions).values({ date, title: d.title, scriptureRef: d.ref, scriptureText: await passage(d.ref), body: d.body, prayer: d.prayer, confession: d.confession });
  }
  if (!(await db.select().from(schema.projects).limit(1)).length) {
    await db.insert(schema.projects).values({ title: "Church Auditorium Completion", targetAmount: "50000000",
      description: "Roofing, windows and seating for the new 2,000-capacity auditorium.\n\nEvery seed counts. Let us arise and build!" });
  }
  if (!(await db.select().from(schema.lessons).limit(1)).length) {
    await db.insert(schema.lessons).values({ lessonDate: day(0), title: "Noah Obeys God", bibleText: "Genesis 6:9-22",
      memoryVerse: "\"Thus did Noah; according to all that God commanded him, so did he.\" — Genesis 6:22",
      story: "A long time ago, people everywhere had stopped obeying God. But one man, Noah, loved God and listened to Him.\n\nGod told Noah to build a very big boat called an ark. It had never rained like that before, and people laughed at Noah. But Noah kept building, because he trusted God.\n\nWhen the rain came, Noah, his family and the animals were safe inside the ark. God kept them safe because Noah obeyed!",
      application: "God wants us to obey Him even when others laugh at us. When we obey God, He takes care of us.",
      activity: "Draw the ark and the animals going in two by two. Can you name six animals?",
      quiz: [{ q: "Who built the ark?", options: ["Moses", "Noah", "David"], answer: 1 },
             { q: "Why did Noah build the ark?", options: ["Because God told him to", "For fishing", "For fun"], answer: 0 },
             { q: "What should we do when God speaks to us?", options: ["Ignore Him", "Obey Him", "Laugh"], answer: 1 }] });
  }
  console.log("Demo content added."); process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
