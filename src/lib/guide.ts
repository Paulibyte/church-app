// In-app user guide. Member topics show to everyone; staff topics only to roles that can use them.
import type { Perm } from "./roles";

export type Topic = { id: string; icon: string; title: string; steps: string[]; tip?: string; link?: [string, string] };
export type Section = { title: string; perm?: Perm; topics: Topic[] };

export const GUIDE: Section[] = [
  { title: "Getting started", topics: [
    { id: "install", icon: "⬇", title: "Install the app on your phone", link: ["/more", "Open Menu"], steps: [
      "Open the Menu tab at the bottom of the screen and tap “Install app”.",
      "On Android (Chrome): tap “Install” when the phone asks. The church icon appears on your home screen.",
      "On iPhone: open the app in Safari, tap the Share button (square with an arrow), then “Add to Home Screen” → “Add”.",
      "From now on, open the app from the icon like any other app."] },
    { id: "account", icon: "👤", title: "Your account and profile", link: ["/me", "My profile"], steps: [
      "Sign up with your phone number (and email if you like) and a password.",
      "If the church approves new members, you will see a waiting page until the church office confirms you.",
      "Tap the person icon at the top right to update your details and photo, or change your password.",
      "Changing your password logs you out on every other phone."],
      tip: "Forgot your password? Contact the church office. An admin can give you a new temporary password, which you can then change under My profile." },
    { id: "navigation", icon: "🧭", title: "Finding your way around", steps: [
      "The bottom bar has Home, Word (devotion and sermons), Bible, Give, and Menu.",
      "Menu shows every feature as a tile: Talk to Pastor, Kids Church, Prayer Wall, Events, Departments and more.",
      "Home shows today's devotion, pinned announcements, the next event and the latest sermon."] },
  ]},
  { title: "Word & worship", topics: [
    { id: "devotion", icon: "☀️", title: "Daily devotion", link: ["/word", "Today's devotion"], steps: [
      "Tap Word (or the devotion card on Home) to read today's devotion: scripture, message, prayer and confession.",
      "Tap “Listen” to hear it read aloud. Under “Voice” you can pick a different voice and speed.",
      "Missed a day? Scroll down to “Recent devotions”."] },
    { id: "sermons", icon: "🎤", title: "Sermons and Watch Live", link: ["/word/sermons", "Sermons"], steps: [
      "Word → Sermons lists messages with video or audio. Search by title, preacher or scripture, or tap a series.",
      "During services, tap “Watch live” on Home or in Word to join the livestream inside the app."] },
    { id: "bible", icon: "📖", title: "Reading the Bible", link: ["/bible", "Open Bible"], steps: [
      "Choose KJV or WEB at the top, then a book and a chapter.",
      "Tap verses to select them, then tap “Share” to send them on WhatsApp or copy them.",
      "Use A− / A+ to change the text size, and “Listen” to hear the chapter read.",
      "Search a word (e.g. “faith”) or type a reference (e.g. “John 3:16”) to jump straight there.",
      "The app remembers where you stopped: look for “Continue reading”."],
      tip: "Chapters you have opened stay available when your network is poor." },
  ]},
  { title: "Giving", topics: [
    { id: "give", icon: "🎁", title: "Paying tithes, offerings and seeds", link: ["/give", "Give now"], steps: [
      "Transfer to the church account shown on the Give page (tap “Copy account number”).",
      "Fill the form: what you're giving for, the amount, and for tithes the month it's for.",
      "Upload a photo or screenshot of your transfer receipt and tap Submit.",
      "Your giving shows as “pending” until the finance team confirms it, then a receipt appears. Tap it to view or print.",
      "“My tithe record” shows each month of the year: green = confirmed, orange = pending."],
      tip: "Only you and the finance team can see your transfer slip." },
    { id: "projects", icon: "🏗", title: "Supporting church projects", link: ["/give/projects", "See projects"], steps: [
      "Give → Church projects shows each project with how much has been raised so far.",
      "Tap “Support this project”, transfer, then submit your slip the same way as tithes."] },
  ]},
  { title: "Care & fellowship", topics: [
    { id: "pastor", icon: "💬", title: "Talking to the Pastor", link: ["/pastor", "Talk to Pastor"], steps: [
      "Menu → Talk to Pastor. Choose a topic, write a subject and your message, then send.",
      "Your conversation is private between you and the pastoral team.",
      "When the pastor replies, Home shows a notice. Open the conversation to read and reply."] },
    { id: "prayer", icon: "🙏", title: "Prayer requests and testimonies", link: ["/prayer", "Prayer wall"], steps: [
      "Menu → Prayer Wall. Write your request. Tick “Share on the prayer wall” if you want members to pray with you, otherwise only the pastors see it.",
      "Tick “Hide my name” to appear as “A church member” on the wall.",
      "Tap “I prayed” on other members' requests to let them know you prayed.",
      "When God answers, tap “Answered?” on your request, then share a testimony. Testimonies appear after the church approves them."] },
    { id: "kids", icon: "🧒", title: "Kids Church (Sunday school)", link: ["/kids", "Kids Church"], steps: [
      "Menu → Kids Church. Add each child's name and date of birth. They are placed in the right class by age.",
      "Open a lesson to see the memory verse and Bible story. Tap “Read me the story” to hear it.",
      "Let your child answer the quiz. Their score is saved and a ⭐ marks completed lessons."] },
    { id: "events", icon: "📅", title: "Events and service check-in", link: ["/events", "Events"], steps: [
      "Menu → Events lists upcoming programmes. Open one to see details and “Add to my calendar”.",
      "If registration is open, tap “Yes, I'll be there” and say how many guests you're bringing.",
      "At service, tap Menu → Check in and type the 6-digit code shown on the screen, or scan the QR code with your camera."] },
    { id: "groups", icon: "👥", title: "Departments, fellowships and announcements", link: ["/groups", "Departments"], steps: [
      "Menu → Departments: tap Join for the units you serve in (Choir, Ushering…) and choose your house fellowship.",
      "You'll then receive their announcements on Home and in Menu → Notices, together with whole-church notices."] },
  ]},
  { title: "For the Pastor & Media team", perm: "publishWord", topics: [
    { id: "a-devotion", icon: "✍️", title: "Posting devotions", link: ["/admin/devotions", "Devotions admin"], steps: [
      "Admin → Devotions → New devotion. Choose the date, title and scripture reference, then write the message (leave a blank line between paragraphs).",
      "Leave “Scripture text” empty and the app fills it in from the Bible (KJV or WEB).",
      "Write several days ahead. Each devotion appears automatically on its date (“Scheduled” → “Live”).",
      "Optionally upload an MP3 recording; otherwise members use read-aloud."] },
    { id: "a-sermons", icon: "📺", title: "Sermons and the livestream", link: ["/admin/sermons", "Sermons admin"], steps: [
      "Admin → Sermons & Live → Add sermon. Paste the YouTube/Facebook link and/or upload the audio.",
      "For the live service, paste that day's YouTube live link in Admin → Church settings → Livestream link. It plays inside the app."] },
    { id: "a-announce", icon: "📣", title: "Announcements", link: ["/admin/announcements", "Announcements admin"], steps: [
      "Admin → Announcements. Choose who it goes to: the whole church, one department, or one fellowship.",
      "Tick “Pin” for important notices so they stay at the top of everyone's Home screen."] },
  ]},
  { title: "For the Pastoral team", perm: "pastoralChat", topics: [
    { id: "a-inbox", icon: "📥", title: "Answering members", link: ["/admin/chats", "Pastor's inbox"], steps: [
      "Admin → Pastor's inbox lists open conversations, with new messages marked.",
      "Open one and reply. The member sees your reply in the app. Their phone number is shown if you need to call.",
      "Tap “Mark resolved” when done. It reopens automatically if the member writes again."] },
    { id: "a-prayer", icon: "🛐", title: "Prayer requests and testimonies", perm: "moderate", link: ["/admin/prayer", "Prayer admin"], steps: [
      "Admin → Prayer & testimonies shows every request with the member's name, including private and anonymous ones.",
      "Remove anything unsuitable from the wall, and approve testimonies before they are published."] } as Topic,
  ]},
  { title: "For the Finance team", perm: "confirmPayments", topics: [
    { id: "a-payments", icon: "✅", title: "Confirming payments", link: ["/admin/payments", "Confirm payments"], steps: [
      "Admin → Confirm payments → Pending. Tap “View slip” and check it against the church bank statement.",
      "If the amount received differs, correct it in the box, then tap Confirm. The member gets a receipt.",
      "If the money did not arrive, type a reason and tap Reject.",
      "“Download CSV” exports all giving for your records or Excel."] },
    { id: "a-projects", icon: "🏗", title: "Church projects", link: ["/admin/projects", "Projects admin"], steps: [
      "Admin → Church projects → New project. Set the target amount, description and photo.",
      "Confirmed donations update the progress bar automatically. Set the status to Completed when done."] },
  ]},
  { title: "For Sunday school teachers", perm: "sundaySchool", topics: [
    { id: "a-kids", icon: "📚", title: "Lessons and classes", link: ["/admin/kids", "Sunday school admin"], steps: [
      "Admin → Sunday school → New lesson. Choose the Sunday and class (or all classes), then add the memory verse, Bible text and story in simple words.",
      "Quiz: write each question, then each option on its own line: “* ” before the right answer and “- ” before the others. Leave a blank line between questions.",
      "Click a class name to see its register with parents' phone numbers."] },
  ]},
  { title: "For ushers & leaders", perm: "attendance", topics: [
    { id: "a-checkin", icon: "📋", title: "Taking attendance", link: ["/admin/attendance", "Attendance"], steps: [
      "Admin → Attendance check-in → Start check-in. Put the code and QR code on the projector.",
      "Members check in from their phones. Search and tap “Present” for members without phones.",
      "Enter first-timers and the total headcount, then tap “Close check-in” after service."] },
    { id: "a-events", icon: "🗓", title: "Events", link: ["/admin/events", "Events admin"], steps: [
      "Admin → Events → New event. Add the date, venue and flyer, and tick RSVP if members should register.",
      "Open the event later to see who registered and how many guests are coming."] },
  ]},
  { title: "For the Church administrator", perm: "manageMembers", topics: [
    { id: "a-members", icon: "🧾", title: "Approving members and assigning roles", link: ["/admin/members", "Members"], steps: [
      "Admin → Members → filter “PENDING” and tap Approve for genuine members.",
      "Super Admins can set roles: Pastor, Finance Officer, Media Team, Sunday School Teacher, Dept/Cell Leader.",
      "Suspend an account to log it out everywhere and block access.",
      "Member forgot their password? Tap “Reset password”, then give them the temporary password privately."] },
    { id: "a-groups", icon: "🏘", title: "Departments and fellowships", link: ["/admin/groups", "Departments admin"], steps: [
      "Admin → Departments & cells: add units and house fellowships, and choose their leaders.",
      "Click a member count to see the roster with phone numbers."] },
    { id: "a-settings", icon: "⚙️", title: "Church settings and branding", perm: "manageSettings", link: ["/admin/settings", "Settings"], steps: [
      "Admin → Church settings: name, logo, colours, service times, livestream link and the bank account members pay into.",
      "Upload a square logo. It is also used as the app icon when members install the app."] } as Topic,
  ]},
];
