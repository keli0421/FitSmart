/* A single local demo store shared by both portals. No personal data is real. */
const STORE_KEY = "fitsmart.demo.v1";
const photos = {
  yoga: "photo-1544367567-0f2fcb009e0b",
  strength: "photo-1534438327276-14e5300c3a48",
  pilates: "photo-1518611012118-696072aa579a",
  boxing: "photo-1549719386-74dfcbf7dbed",
  hiit: "photo-1517836357463-d25dfeac3438",
  cycling: "photo-1534787238916-9ba6764efd4f",
  mobility: "photo-1506126613408-eca07ce68773",
};
function photo(type, w = 900) {
  return `https://images.unsplash.com/${photos[type]}?auto=format&fit=crop&w=${w}&q=85`;
}
function initialData() {
  const specs = [
    [
      "yoga",
      "Morning Flow Yoga",
      "Yoga",
      "Emma Wilson",
      "2026-12-14",
      "07:30",
      50,
      16,
      12,
    ],
    [
      "strength",
      "Strength Training",
      "Strength Training",
      "James Chen",
      "2026-12-15",
      "18:00",
      60,
      20,
      20,
    ],
    [
      "pilates",
      "Core & Balance",
      "Pilates",
      "Sofia Lee",
      "2026-12-14",
      "12:00",
      45,
      14,
      9,
    ],
    [
      "boxing",
      "Boxing Fundamentals",
      "Boxing",
      "Marcus Tan",
      "2026-12-14",
      "18:30",
      60,
      16,
      11,
    ],
    [
      "hiit",
      "Full Body HIIT",
      "HIIT",
      "Alex Rivera",
      "2026-12-15",
      "07:00",
      45,
      18,
      13,
    ],
    [
      "mobility",
      "Restore & Reset",
      "Mobility",
      "Emma Wilson",
      "2026-12-17",
      "18:00",
      40,
      16,
      8,
    ],
    [
      "cycling",
      "Rhythm Ride",
      "Cycling",
      "Sofia Lee",
      "2026-12-16",
      "17:30",
      45,
      20,
      17,
    ],
  ];
  return {
    version: 1,
    role: null,
    remember: false,
    profile: {
      name: "Alex Morgan",
      email: "alex.morgan@example.com",
      goal: "Flexibility",
      time: "Evening",
      types: ["Yoga", "Mobility"],
      ai: true,
      marketing: false,
      personalised: true,
      mfa: false,
    },
    classes: specs.map((a, i) => ({
      id: a[0],
      name: a[1],
      category: a[2],
      trainer: a[3],
      date: a[4],
      time: a[5],
      duration: a[6],
      capacity: a[7],
      confirmed: a[8],
      queue: i === 1 ? ["me", "M1042", "M1037", "M1055", "M1019", "M1061"] : [],
      invites: [],
      checked: Math.floor(a[8] * 0.75),
    })),
    bookings: [
      { classId: "yoga", status: "Confirmed" },
      { classId: "strength", status: "Waitlisted" },
      { classId: "pilates", status: "Completed", historical: true },
      { classId: "boxing", status: "Cancelled", historical: true },
    ],
    hidden: [],
    dismissed: [],
    contacts: [],
    caseStep: 0,
    logs: [
      { text: "Daily encrypted backup completed (simulated)", time: "08:00" },
      {
        text: "Manager MFA verification successful (simulated)",
        time: "07:42",
      },
    ],
    settings: { notifications: true, autoWaitlist: true },
  };
}
function readData() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY));
    if (d?.version === 1) return d;
  } catch {}
  return initialData();
}
let state = readData();
function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    document.getElementById("toast").textContent =
      "Storage is unavailable. Changes last only in this session.";
  }
}
function logEvent(text) {
  state.logs.unshift({
    text,
    time: new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  });
  state.logs = state.logs.slice(0, 30);
}
function booking(c) {
  return state.bookings.find((b) => b.classId === c.id && !b.historical);
}
function available(c) {
  return c.capacity - c.confirmed - c.invites.length;
}
function inviteNext(c) {
  while (available(c) > 0 && c.queue.length) {
    const member = c.queue.shift();
    c.invites.push({ member, expires: Date.now() + 600000 });
    if (member === "me") {
      const b = booking(c);
      if (b) b.status = "Spot Available";
    }
    logEvent(
      `${c.name}: spot reserved for ${member === "me" ? "M1001" : member} for 10 minutes`,
    );
  }
}
function settle(c, member, accept) {
  const i = c.invites.findIndex((x) => x.member === member);
  if (i < 0) return false;
  c.invites.splice(i, 1);
  if (accept) c.confirmed++;
  if (member === "me") {
    const b = booking(c);
    if (b) b.status = accept ? "Confirmed" : "Cancelled";
  }
  logEvent(
    `${c.name}: ${member === "me" ? "M1001" : member} ${accept ? "confirmed" : "declined / expired"}`,
  );
  inviteNext(c);
  persist();
  return true;
}
function expireInvites() {
  let changed = false;
  state.classes.forEach((c) =>
    c.invites
      .filter((i) => i.expires <= Date.now())
      .forEach((i) => {
        settle(c, i.member, false);
        changed = true;
      }),
  );
  return changed;
}
