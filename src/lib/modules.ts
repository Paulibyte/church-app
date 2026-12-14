// Feature tiles shown to members. `stage` marks modules still being built.
export const MODULES = [
  { href: "/word", label: "Devotion", icon: "sun", stage: 2 },
  { href: "/word/sermons", label: "Sermons", icon: "mic", stage: 2 },
  { href: "/live", label: "Watch Live", icon: "live", stage: 2 },
  { href: "/bible", label: "Bible", icon: "book", stage: 3 },
  { href: "/give", label: "Tithe & Give", icon: "gift", stage: 4 },
  { href: "/give/projects", label: "Projects", icon: "star", stage: 4 },
  { href: "/pastor", label: "Talk to Pastor", icon: "chat", stage: 5 },
  { href: "/kids", label: "Kids Church", icon: "kids", stage: 6 },
  { href: "/prayer", label: "Prayer Wall", icon: "pray", stage: 7 },
  { href: "/testimonies", label: "Testimonies", icon: "star", stage: 7 },
  { href: "/events", label: "Events", icon: "calendar", stage: 8 },
  { href: "/groups", label: "Departments", icon: "users", stage: 9 },
  { href: "/announcements", label: "Notices", icon: "bell", stage: 9 },
  { href: "/checkin", label: "Check in", icon: "check", stage: 8 },
] as const;

export const CURRENT_STAGE = 9;
