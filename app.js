const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const icon = (n) => `<i data-lucide="${n}" class="icon"></i>`;
const button = (label, action, cls = "", extra = "") =>
  `<button class="btn ${cls}" data-action="${action}" ${extra}>${label}</button>`;
const badge = (s) =>
  `<span class="badge ${/Wait|Spot/.test(s) ? "amber" : /Cancel|Complete/.test(s) ? "gray" : ""}">${esc(s)}</span>`;
const completedCount = () => state.bookings.filter((b) => b.checked).length;
const monthlyCount = () => 8 + completedCount();
const classBy = (id) => state.classes.find((c) => c.id === id);
const day = (c) =>
  new Date(c.date + "T12:00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
const stat = (label, value, note, ico) =>
  `<div class="panel stat"><div class="stat-label">${label}<span class="stat-icon">${icon(ico)}</span></div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
let page = state.role === "manager" ? "overview" : "dashboard",
  tab = "Upcoming",
  filter = {
    search: "",
    category: "All classes",
    time: "Any time",
    availability: "All availability",
    date: "",
  },
  modalType = "",
  lastFocus = null;
const memberNav = [
  ["dashboard", "layout-dashboard", "Dashboard"],
  ["classes", "calendar-days", "Classes"],
  ["bookings", "ticket", "My Bookings"],
  ["progress", "chart-no-axes-combined", "My Progress"],
  ["profile", "sliders-horizontal", "Profile & Privacy"],
];
const managerNav = [
  ["overview", "layout-dashboard", "Overview"],
  ["members", "users", "Members"],
  ["classes", "calendar-days", "Classes"],
  ["bookings", "ticket", "Bookings"],
  ["waitlist", "list-ordered", "Waitlist"],
  ["analytics", "sparkles", "AI Analytics"],
  ["security", "shield-check", "Staff & Security"],
  ["settings", "settings-2", "Settings"],
];
function icons() {
  if (window.lucide) lucide.createIcons();
}
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(
    () => $("#toast").classList.remove("show"),
    3500,
  );
}
function head(title, sub, action = "") {
  return `<div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div>${action}</div>`;
}
function panel(title, content, sub = "", action = "") {
  return `<section class="panel"><div class="panel-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${action}</div>${content}</section>`;
}
function render() {
  expireInvites();
  if (!state.role) {
    renderLogin();
    return;
  }
  const manager = state.role === "manager",
    nav = manager ? managerNav : memberNav,
    label = nav.find((n) => n[0] === page)?.[2] || "Dashboard";
  $("#app").innerHTML =
    `<aside class="sidebar"><div class="brand"><span class="brand-mark">${icon("activity")}</span><span>FitSmart<span style="color:#6b9369">.</span></span></div><div class="eyebrow">${manager ? "Management" : "Your workspace"}</div><nav class="nav" aria-label="Main navigation">${nav.map(([id, i, t]) => `<button data-page="${id}" class="${page === id ? "active" : ""}" ${page === id ? 'aria-current="page"' : ""}>${icon(i)}<span>${t}</span></button>`).join("")}</nav><div class="sidebar-bottom"><div class="side-help">${icon("sprout")}<h3 style="margin-top:10px">A little progress, daily.</h3><p>Your next great session is one booking away.</p>${button("Explore classes " + icon("arrow-up-right"), "navigate:classes", "sm")}</div><nav class="nav"><button data-action="signout">${icon("log-out")}<span>Sign Out</span></button></nav><div class="sidebar-user"><div class="avatar">${manager ? "JL" : "AM"}</div><div><strong class="small">${manager ? "Jamie Lee" : esc(state.profile.name)}</strong><p class="muted" style="font-size:10px">${manager ? "Centre manager" : "Premium member"}</p></div></div></div></aside><div class="shell"><header class="topbar"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Toggle navigation">${icon("menu")}</button><div class="breadcrumb">Workspace <span>/</span> <strong>${label}</strong></div><div class="top-actions"><span class="demo-label">DEMO WORKSPACE</span><button class="role-switch" data-action="switch">${icon("repeat-2")} ${manager ? "Member Portal" : "Management Portal"}</button><button class="icon-btn" data-action="notifications" aria-label="Notifications">${icon("bell")}</button><span class="top-divider"></span><div class="avatar">${manager ? "JL" : "AM"}</div></div></header><main class="fade-in">${content()}<footer class="footer"><span>© 2026 FitSmart. A healthier way to manage.</span><span>PISDM prototype · Simulated data · Singapore</span></footer></main></div>`;
  icons();
}
function content() {
  if (state.role === "manager") {
    switch (page) {
      case "overview":
        return management();
      case "analytics":
        return analytics();
      case "members":
        return members();
      case "bookings":
        return managerBookings();
      case "waitlist":
        return waitlist();
      case "security":
        return security();
      case "settings":
        return settings();
      case "classes":
        return classes();
      default:
        page = "overview";
        return management();
    }
  }
  switch (page) {
    case "dashboard":
      return dashboard();
    case "classes":
      return classes();
    case "bookings":
      return myBookings();
    case "progress":
      return progress();
    case "profile":
      return profile();
    default:
      page = "dashboard";
      return dashboard();
  }
}
function renderLogin() {
  $("#app").innerHTML =
    `<div class="login"><div class="login-visual"><img src="${photo("strength", 1600)}" alt="A sunlit fitness studio with strength training equipment"><div class="brand"><span class="brand-mark">${icon("activity")}</span>FitSmart.</div><div><div class="eyebrow" style="margin-bottom:20px">A stronger everyday</div><h1>Your goals.<br>Your community.<br>Your space to grow.</h1><p>Thoughtful training. Seamless bookings. More room for what moves you.</p></div><span class="small">PISDM system prototype · Kaplan Singapore</span></div><div class="login-form"><div class="login-inner"><div class="brand" style="padding:0">${icon("activity")} FitSmart.</div><h1>Welcome back</h1><p>Your next chapter starts here.</p><form id="login-form"><label class="form-field">Email Address<input name="email" type="email" required autocomplete="off" placeholder="alex.morgan@example.com" value="${state.remember ? esc(state.profile.email) : ""}"></label><label class="form-field">Password<div class="password-wrap"><input name="password" type="password" required minlength="4" autocomplete="off" placeholder="Enter demo password"><button type="button" class="icon-btn" data-action="password" aria-label="Show password">${icon("eye")}</button></div></label><div class="row between small"><label><input name="remember" type="checkbox" ${state.remember ? "checked" : ""}> Remember Me</label>${button("Forgot Password", "forgot", "link", 'type="button"')}</div><button class="btn primary wide" type="submit">Sign In ${icon("arrow-right")}</button></form><div class="login-divider">OR EXPLORE THE DEMO</div><div class="demo-buttons">${button(icon("user") + " Demo Member", "login:member")}${button(icon("shield-check") + " Demo Manager", "login:manager")}</div><p class="small muted" style="margin-top:22px">Fictional accounts only. Use either demo button, or enter alex.morgan@example.com / manager@example.com with the demo password <b>demo1234</b>.</p></div></div></div>`;
  icons();
}
function bars(values, labels = ["M", "T", "W", "T", "F", "S", "S"]) {
  const max = Math.max(...values, 1);
  return `<div class="bars">${values.map((v, i) => `<div class="bar-col"><div class="bar ${i === 3 ? "highlight" : ""}" style="height:${(v / max) * 93}px" title="${labels[i]}: ${v}"></div><span>${labels[i]}</span></div>`).join("")}</div>`;
}
function upcoming(c) {
  return `<div class="upcoming-row"><div class="date-tile">${new Date(c.date + "T12:00:00").toLocaleDateString("en-GB", { month: "short" })}<b>${c.date.slice(-2)}</b></div><div><h3>${c.name}</h3><p>${c.time} · ${c.duration} min · ${c.trainer}</p></div><span class="push">${badge(booking(c)?.status || "Confirmed")}</span><button class="icon-btn" data-action="detail:${c.id}" aria-label="View ${c.name}">${icon("chevron-right")}</button></div>`;
}
function dashboard() {
  const bookings = state.bookings.filter((b) => b.status === "Confirmed"),
    recs = state.classes
      .filter(
        (c) =>
          !state.hidden.includes(c.id) &&
          !booking(c) &&
          state.profile.types.includes(c.category),
      )
      .concat(
        state.classes.filter(
          (c) =>
            !state.hidden.includes(c.id) &&
            !booking(c) &&
            !state.profile.types.includes(c.category),
        ),
      )
      .slice(0, 3);
  return (
    head(
      `Good morning, ${esc(state.profile.name.split(" ")[0])} ${icon("sun")}`,
      "A little stronger, a little closer. Let’s make today count.",
      button(icon("calendar-days") + " Browse classes", "navigate:classes"),
    ) +
    `<section class="hero"><img src="${photo("yoga", 1200)}" alt="Member stretching during a yoga session"><div class="hero-copy"><div class="eyebrow">Make time for yourself</div><h2>Find your balance.<br>Build your momentum.</h2><p>A good week starts with a little movement.<br>Your next favourite class is waiting.</p>${button("Find your next class " + icon("arrow-right"), "navigate:classes", "light")}</div><div class="hero-tag">${icon("leaf")} Move well. Feel better.</div></section><div class="stats">${stat("Membership", "Premium", '<span class="positive">● Active</span> · Renews 31 Jan 2027', "badge-check")}${stat("Classes this month", monthlyCount(), '<span class="positive">↗ 2 more</span> than last month', "calendar-check")}${stat("Upcoming classes", bookings.length, "Your next steps, already planned", "ticket")}${stat("Monthly goal", `${monthlyCount()} <span class="unit">/ 12 sessions</span>`, `<span class="positive">${Math.round((monthlyCount() / 12) * 100)}% complete</span> · Keep it going`, "target")}</div><div class="dashboard-grid">${panel(
      "Your upcoming classes",
      bookings.length
        ? bookings
            .slice(0, 3)
            .map((b) => upcoming(classBy(b.classId)))
            .join("")
        : '<p class="muted">Your schedule has room for something good. Browse classes to book a session.</p>',
      "Make room for your next session.",
      button("View all " + icon("arrow-right"), "navigate:bookings", "link"),
    )}${panel("Weekly attendance", `<div class="row between"><div class="attendance-summary">4 <small>sessions this week</small></div><span class="badge">+1 vs. last week</span></div>${bars([1, 1, 0, 1, 0, 1, 0])}<div class="chart-foot">Your weekly target: 4 sessions · Nicely done.</div>`, "7 – 13 December 2026")}</div>${state.profile.ai && state.profile.personalised ? `<div class="panel-head recommend-head"><div><h2>${icon("sparkles")} Picked for your next move <span class="ai-badge">AI RECOMMENDATIONS</span></h2><p>A thoughtful selection, inspired by your goals and routine.</p></div>${button("Explore all " + icon("arrow-right"), "navigate:classes", "link")}</div><div class="class-grid">${recs.map((c) => classCard(c, true)).join("")}</div>${recs.length ? "" : '<div class="empty">All suggestions hidden. Browse classes or reset the demo for more.</div>'}` : panel("Explore at your own pace", '<p class="muted">Personalised recommendations are off. All classes and bookings are still available.</p>', "", button("Browse classes", "navigate:classes", "primary"))}`
  );
}
function recommendation(c) {
  const goal = state.profile.goal.toLowerCase(),
    match = state.profile.types.includes(c.category);
  return `Recommended because ${match ? "this class matches your preferred " + c.category.toLowerCase() + " training and supports" : "it adds variety to your recent yoga bookings and complements"} your ${goal} goal. ${Number(c.time.slice(0, 2)) >= 16 && state.profile.time === "Evening" ? "Its evening time matches your availability." : "Try this session if the time fits your schedule."}`;
}
function classCard(c, rec = false) {
  const b = booking(c),
    spots = available(c),
    status =
      b &&
      ["Confirmed", "Waitlisted", "Spot Available", "Completed"].includes(
        b.status,
      )
        ? b.status
        : null;
  return `<article class="class-card"><div class="class-photo" data-action="detail:${c.id}" tabindex="0" role="button" aria-label="View ${c.name}"><img src="${photo(c.id)}" alt="${c.category} training" loading="lazy"><span class="badge">${c.category}</span></div><div class="class-body"><h3><button class="btn link" style="font:inherit;color:inherit" data-action="detail:${c.id}">${c.name}</button></h3><p>with ${c.trainer}</p><div class="class-meta">${icon("calendar-days")} ${day(c)} <span>·</span> ${c.time} <span>·</span> ${c.duration} min</div><div class="capacity-line"><span style="width:${(c.confirmed / c.capacity) * 100}%"></span></div><div class="row between small muted"><span>${c.confirmed} / ${c.capacity} booked</span><span>${spots > 0 ? spots + " spots left" : c.invites.length ? "Spot reserved" : "Class full"}</span></div>${rec ? `<div class="reason">${icon("sparkles")} ${recommendation(c)}</div>` : ""}<div class="card-footer"><span class="small muted">${icon("map-pin")} Studio ${c.id === "strength" ? "02" : "01"}</span>${state.role === "manager" ? button("Manage", "manage:" + c.id, "sm") : status ? button(status, status === "Spot Available" ? "offer:" + c.id : "navigate:bookings", "sm") : button(spots > 0 && !c.queue.length ? "Book Now" : "Join Waitlist", "book:" + c.id, "primary sm")}</div>${rec ? `<div class="recommend-actions">${button("Why this recommendation?", "why:" + c.id, "link")}${button("Not Interested", "hide:" + c.id, "link")}</div>` : ""}</div></article>`;
}
function classes() {
  const matches = state.classes.filter(
    (c) =>
      (!filter.search ||
        [c.name, c.trainer, c.category]
          .join(" ")
          .toLowerCase()
          .includes(filter.search.toLowerCase())) &&
      (filter.category === "All classes" || c.category === filter.category) &&
      (!filter.date || c.date === filter.date) &&
      (filter.time === "Any time" ||
        (filter.time === "Morning"
          ? +c.time.slice(0, 2) < 12
          : filter.time === "Afternoon"
            ? +c.time.slice(0, 2) >= 12 && +c.time.slice(0, 2) < 17
            : +c.time.slice(0, 2) >= 17)) &&
      (filter.availability === "All availability" ||
        (filter.availability === "Available"
          ? available(c) > 0
          : available(c) === 0)),
  );
  return (
    head(
      "Find your next move",
      "A class for every pace, every goal, and every version of you.",
      button(icon("rotate-ccw") + " Clear filters", "clear-filters"),
    ) +
    `<div class="filters"><input class="search" aria-label="Search classes" data-filter="search" placeholder="Search classes or trainers…" value="${esc(filter.search)}"><input aria-label="Class date" type="date" data-filter="date" value="${filter.date}"><select aria-label="Class category" data-filter="category">${["All classes", ...new Set(state.classes.map((c) => c.category))].map((x) => `<option ${filter.category === x ? "selected" : ""}>${x}</option>`).join("")}</select><select aria-label="Time of day" data-filter="time">${["Any time", "Morning", "Afternoon", "Evening"].map((x) => `<option ${filter.time === x ? "selected" : ""}>${x}</option>`).join("")}</select><select aria-label="Availability" data-filter="availability">${["All availability", "Available", "Full"].map((x) => `<option ${filter.availability === x ? "selected" : ""}>${x}</option>`).join("")}</select></div><div class="row between" style="margin-bottom:18px"><span class="small muted">${matches.length} classes · 14–17 December 2026</span><span class="small muted">All times in Singapore (SGT)</span></div><div class="class-grid" id="class-results">${matches.map((c) => classCard(c)).join("")}</div>${matches.length ? "" : '<div class="empty"><h3>No classes found</h3><p>Try another date or clear your filters.</p></div>'}`
  );
}
function myBookings() {
  const statuses = {
      Upcoming: ["Confirmed", "Spot Available"],
      Waitlisted: ["Waitlisted", "Spot Available"],
      Completed: ["Completed"],
      Cancelled: ["Cancelled"],
    },
    list = state.bookings.filter((b) => statuses[tab].includes(b.status));
  return (
    head(
      "My bookings",
      "Your next session, and every step along the way.",
      button(icon("plus") + " Book a class", "navigate:classes"),
    ) +
    `<div class="notice">${icon("flask-conical")} <b>Try the automatic waitlist.</b> Strength Training · Tuesday 18:00 · 20 places · You start first in a queue of 6. ${button("Simulate a cancellation", "simulate:strength", "sm")}</div><div class="tabs">${Object.keys(
      statuses,
    )
      .map(
        (t) =>
          `<button data-action="tab:${t}" class="${t === tab ? "active" : ""}">${t} <span class="small">${state.bookings.filter((b) => statuses[t].includes(b.status)).length}</span></button>`,
      )
      .join("")}</div>${
      list
        .map((b) => {
          const c = classBy(b.classId);
          return `<article class="panel booking-card"><img src="${photo(c.id, 300)}" alt="${c.category}"><div><h3>${c.name}</h3><p>${day(c)} · ${c.time} · ${c.duration} min</p><p>${c.trainer}${b.historical ? " · Previous session, 8 Dec" : ""}</p><div style="margin-top:7px">${badge(b.status)} ${b.checked ? badge("Checked in") : ""}${b.status === "Waitlisted" ? `<span class="small muted"> · Queue position ${c.queue.indexOf("me") + 1}</span>` : ""}</div></div><div class="booking-actions">${b.status === "Confirmed" ? button(b.checked ? "Checked In" : "Check In", "checkin:" + c.id, "primary sm", b.checked ? "disabled" : "") + button("Cancel Booking", "cancel:" + c.id, "sm") : b.status === "Waitlisted" ? button("Leave Waitlist", "leave:" + c.id, "sm") : b.status === "Spot Available" ? button("Confirm Spot", "confirm:" + c.id + ":me", "primary sm") + button("Decline Spot", "decline:" + c.id + ":me", "sm") : button("View class", "detail:" + c.id, "sm")}</div></article>`;
        })
        .join("") ||
      '<div class="empty"><h3>Nothing here yet</h3><p>Your bookings will appear in this tab.</p></div>'
    }`
  );
}
function lineChart(forecast = false, personal = false) {
  const attendance = state.classes.reduce((a, c) => a + c.checked, 0),
    v = personal
      ? [2, 3, 4, 5, 6, 7, monthlyCount()]
      : [42, 58, 49, 72, 65, 80, attendance],
    all = forecast ? [...v, 85, 91, 86, 98] : v,
    w = 600,
    h = 145,
    chartMax = personal ? 12 : 110,
    step = 520 / (all.length - 1),
    points = all.map((n, i) => `${45 + i * step},${165 - (n / chartMax) * h}`),
    split = forecast ? 6 : all.length - 1;
  return `<svg class="chart" viewBox="0 0 600 205" role="img" aria-label="${forecast ? "Simulated actual and forecast attendance" : "Attendance trend with live check-ins"}"><defs><linearGradient id="shade${forecast}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#85a87d" stop-opacity=".2"/><stop offset="1" stop-color="#85a87d" stop-opacity="0"/></linearGradient></defs>${(personal ? [0, 3, 6, 9, 12] : [0, 25, 50, 75, 100]).map((n) => `<line x1="40" y1="${165 - (n / chartMax) * h}" x2="575" y2="${165 - (n / chartMax) * h}" stroke="#edf0eb"/><text x="12" y="${169 - (n / chartMax) * h}">${n}</text>`).join("")}<polygon points="45,165 ${points.slice(0, split + 1).join(" ")} ${45 + split * step},165" fill="url(#shade${forecast})"/><polyline points="${points.slice(0, split + 1).join(" ")}" fill="none" stroke="#668d6b" stroke-width="2.5" stroke-linejoin="round"/>${forecast ? `<polyline points="${points.slice(split).join(" ")}" fill="none" stroke="#8fae72" stroke-width="2.5" stroke-dasharray="6 5"/><line x1="${45 + split * step}" x2="${45 + split * step}" y1="20" y2="167" stroke="#ccd7c7" stroke-dasharray="3 4"/>` : ""}${all.map((n, i) => `<circle cx="${45 + i * step}" cy="${165 - (n / chartMax) * h}" r="3" fill="${i > split ? "#9eb985" : "#668d6b"}"/><text x="${45 + i * step}" y="192" text-anchor="middle">${i + 6} Dec</text>`).join("")}</svg>`;
}
function progress() {
  return (
    head(
      "Your progress, at a glance",
      "Consistency is a good look on you. Here’s how it’s adding up.",
    ) +
    `<div class="stats">${stat("Monthly attendance", monthlyCount(), "December 2026", "calendar-check")}${stat("Total visits", 64 + state.bookings.filter((b) => b.checked).length, "Since joining in March", "footprints")}${stat("Completed classes", 48 + completedCount(), "Across 7 class types", "check-check")}${stat("Weekly activity", '4 <span class="unit">sessions</span>', "Your weekly goal reached", "activity")}</div><div class="dashboard-grid">${panel("Monthly attendance", lineChart(false, true), "Cumulative member sessions · demo check-ins included")}${panel("Weekly activity", bars([1, 1, 0, 1, 0, 1, 0]), "Four sessions, one stronger you.")}${panel(
      "Favourite classes",
      state.classes
        .slice(0, 4)
        .map(
          (c, i) =>
            `<div class="occupancy-row"><div class="row between"><span>${c.category}</span><span>${[12, 9, 7, 5][i]} sessions</span></div><div class="progress-line"><span style="width:${[90, 68, 52, 37][i]}%"></span></div></div>`,
        )
        .join(""),
      "Based on your illustrative training history",
    )}${panel("Fitness goals", `<h3>${esc(state.profile.goal)}</h3><p class="small muted" style="margin-top:8px">Monthly session goal</p><div class="progress-line"><span style="width:${Math.min(100, (monthlyCount() / 12) * 100)}%"></span></div><p class="small muted">${monthlyCount()} of 12 sessions complete</p><div style="margin-top:25px">${button("Update preferences", "navigate:profile")}</div>`, "Make progress your own")}</div>`
  );
}
function toggle(key, value) {
  return `<button class="toggle ${value ? "on" : ""}" role="switch" aria-checked="${value}" aria-label="${key}" data-action="toggle:${key}"></button>`;
}
function settingRow(title, desc, control) {
  return `<div class="settings-row"><div><h3>${title}</h3><p>${desc}</p></div>${control}</div>`;
}
function profile() {
  const p = state.profile;
  return (
    head(
      "Profile & privacy",
      "Your information. Your preferences. Your choice.",
    ) +
    `<div class="dashboard-grid"><div class="stack">${panel("Personal information", `<form id="profile-form"><div class="form-grid"><label>Member ID<input value="M1001" disabled></label><label>Membership Type<input value="Premium" disabled></label><label>Full Name<input name="name" value="${esc(p.name)}" required maxlength="60"></label><label>Email<input name="email" type="email" value="${esc(p.email)}" required></label><label>Fitness Goals<select name="goal">${["Flexibility", "Strength", "Endurance", "General Fitness"].map((x) => `<option ${p.goal === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>Preferred Training Time<select name="time">${["Morning", "Afternoon", "Evening"].map((x) => `<option ${p.time === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><div class="full"><p class="small muted" style="margin-bottom:12px">Preferred Class Types</p><div class="row wrap">${["Yoga", "Pilates", "Strength Training", "Boxing", "HIIT", "Mobility", "Cycling"].map((x) => `<label class="row" style="flex-direction:row"><input name="types" type="checkbox" value="${x}" ${p.types.includes(x) ? "checked" : ""}> ${x}</label>`).join("")}</div></div></div><div class="form-actions"><button type="submit" class="btn primary">Save changes</button></div></form>`, "Fictional demo profile · no real personal information")}${panel("Security settings", settingRow("Password", "Demo credentials only", button("Change Password", "change-password", "sm")) + settingRow("Two-Factor Authentication", "Simulated additional account protection", toggle("mfa", p.mfa)) + settingRow("Current session", "Signed in as a demo member", button("Sign Out", "signout", "sm")))}</div><div class="stack" style="align-content:start">${panel("Privacy settings", settingRow("AI Recommendations", "Use fitness preferences and booking history.", toggle("ai", p.ai)) + settingRow("Marketing Notifications", "Receive news and occasional offers.", toggle("marketing", p.marketing)) + settingRow("Personalised Suggestions", "Allow personalised class discovery.", toggle("personalised", p.personalised)) + settingRow("Data Access Request", "Download a copy of your local demo profile.", button("Request data", "export", "sm")))}<div class="notice">${icon("shield-check")} <b>You’re in control.</b><br>All optional permissions can be turned off. You can always book classes and manage your membership.<br><br>This prototype stores demo information in this browser only. Security controls are simulated.</div></div></div>`
  );
}
function totals() {
  return {
    confirmed: state.classes.reduce((n, c) => n + c.confirmed, 0),
    capacity: state.classes.reduce((n, c) => n + c.capacity, 0),
    waiting: state.classes.reduce(
      (n, c) => n + c.queue.length + c.invites.length,
      0,
    ),
    checked: state.classes.reduce((n, c) => n + c.checked, 0),
  };
}
function occupancy() {
  return state.classes
    .map(
      (c) =>
        `<div class="occupancy-row"><div class="row between"><span>${c.category}</span><span>${Math.round((c.confirmed / c.capacity) * 100)}%</span></div><div class="progress-line"><span style="width:${(c.confirmed / c.capacity) * 100}%"></span></div></div>`,
    )
    .join("");
}
function heatmap() {
  return `<div class="heatmap"><span></span>${["06", "08", "10", "12", "14", "16", "18", "20"].map((t) => `<span>${t}</span>`).join("")}${["M", "T", "W", "T", "F", "S", "S"].map((d, i) => `<span>${d}</span>${[0.25, 0.5, 0.2, 0.4, 0.2, 0.6, 0.95, 0.65].map((v, j) => `<div class="heat-cell" style="background:rgba(89,132,78,${Math.min(1, v + (i % 3) * 0.07)})" title="${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]} ${6 + j * 2}:00 · ${Math.round(v * 100)}% typical occupancy"></div>`).join("")}`).join("")}</div><div class="chart-foot">Illustrative hourly pattern · Low ░ ▒ ▓ High</div>`;
}
function alerts() {
  return (
    ["M1024", "M1086"]
      .filter((id) => !state.dismissed.includes(id))
      .map(
        (id, i) =>
          `<div class="retention"><div class="avatar">${id.slice(-2)}</div><div><h3>${id} <span class="badge amber">Review suggested</span></h3><p>Last visit: ${i ? 16 : 21} days ago · Attendance down ${i ? "45" : "60"}%</p><p>Significant decrease in attendance.</p></div><div class="row push wrap">${button("Review", "review:" + id, "sm")}${button(state.contacts.includes(id) ? "Contact recorded" : "Contact Member", "contact:" + id, "sm", state.contacts.includes(id) ? "disabled" : "")}${button("Dismiss", "dismiss:" + id, "link")}</div></div>`,
      )
      .join("") || '<p class="muted">No pending retention alerts.</p>'
  );
}
function management() {
  const t = totals();
  return (
    head(
      "A clear view of your centre",
      "Welcome back, Jamie. Here’s how the week is shaping up.",
      button(icon("download") + " Export report", "report"),
    ) +
    `<div class="stats five">${stat("Active members", "128", "Fictional membership register", "users")}${stat("Today’s bookings", "0", "12 Dec · Next classes begin 14 Dec", "calendar-check")}${stat("Attendance rate", Math.round((t.checked / t.confirmed) * 100) + "%", "Simulated check-ins / confirmed", "activity")}${stat("Waiting list", t.waiting, "Queued + reserved invitations", "list-ordered")}${stat("Class occupancy", Math.round((t.confirmed / t.capacity) * 100) + "%", `${t.confirmed} of ${t.capacity} places booked`, "chart-pie")}</div><div class="dashboard-grid">${panel("Attendance trends", lineChart(), "6–12 December · final point includes live check-ins", badge("7 days"))}${panel("Class occupancy", occupancy(), "Live confirmed bookings · 14–17 December")}${panel("AI attendance forecast", lineChart(true) + '<div class="legend"><span>Actual attendance</span><span>Forecast (illustrative)</span></div>', "A simulated planning aid, not a production AI model")}${panel("Peak hours", heatmap(), "Typical visits by weekday and hour")}</div>${panel("Member retention insights", alerts(), "AI flags patterns. Staff decide whether to take action.", badge("AI assisted"))}`
  );
}
function analytics() {
  return (
    head(
      "Insight for the next move",
      "Explainable, simulated predictions to support human decisions.",
    ) +
    `<div class="notice">${icon("sparkles")} <b>AI simulation.</b> Forecasts and retention signals are fixed illustrative outputs. They do not use an AI API and are not real predictions.</div><div class="dashboard-grid">${panel("Attendance forecast", lineChart(true) + '<div class="legend"><span>Historical actual</span><span>Future forecast · dashed</span></div>', "Expected attendance over the next four days")}${panel("Demand planning", `<h3>Tuesday strength sessions are in demand</h3><p class="muted small" style="margin:12px 0">Strength Training has ${classBy("strength").queue.length} queued members and ${classBy("strength").invites.length} reserved invitations. Consider adding an evening session after reviewing trainer availability.</p>${button("Review class capacity", "navigate:waitlist", "primary")}<div class="chart-foot">Inputs: bookings, waitlist length, historical attendance.<br>Limitations: illustrative sample; no weather or seasonal effects.</div>`, "Staff review required")}</div>${panel("Member retention alerts", alerts(), "Suggested by declining attendance; never an automatic outreach decision")}`
  );
}
function waitlist() {
  const c = classBy("strength");
  return (
    head(
      "Every place has potential",
      "Keep your queues moving and your classes connected.",
      button(
        icon("flask-conical") + " Simulate cancellation",
        "simulate:strength",
        "primary",
      ),
    ) +
    `<div class="notice">Strength Training · Tuesday 15 December, 18:00. Invitations follow queue order, reserve one place, and expire after 10 minutes. Confirmations and declines below simulate the selected member’s response.</div>${panel("Live class availability", `<div class="table-wrap"><table><thead><tr>${["Class", "Capacity", "Confirmed", "Available", "Waiting", "Invitations", "Attendance", "Actions"].map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${state.classes.map((c) => `<tr><td>${c.name}</td><td>${c.capacity}</td><td>${c.confirmed}</td><td>${available(c)}</td><td>${c.queue.length}</td><td>${c.invites.length}</td><td>${c.confirmed ? Math.round((c.checked / c.confirmed) * 100) : 0}%</td><td>${button("Manage", "manage:" + c.id, "sm")}</td></tr>`).join("")}</tbody></table></div>`)}<div class="dashboard-grid" style="margin-top:22px">${panel("Strength Training · queue", `<div class="table-wrap"><table><thead><tr><th>Position</th><th>Member</th><th>Status</th><th>Action</th></tr></thead><tbody>${c.invites.map((i) => `<tr><td>Reserved</td><td>${i.member === "me" ? "M1001 · Alex" : i.member}</td><td><span data-countdown="${i.expires}"></span></td><td>${button("Confirm", "confirm:" + c.id + ":" + i.member, "primary sm")} ${button("Decline", "decline:" + c.id + ":" + i.member, "sm")}</td></tr>`).join("")}${c.queue.map((m, i) => `<tr><td>${i + 1}</td><td>${m === "me" ? "M1001 · Alex" : m}</td><td>${badge("Waitlisted")}</td><td>—</td></tr>`).join("")}</tbody></table></div>${!c.queue.length && !c.invites.length ? '<p class="muted">The queue is empty.</p>' : ""}`, "First in, first invited")}${panel(
      "Invitation activity",
      state.logs
        .filter((l) => l.text.includes("Strength"))
        .slice(0, 5)
        .map(
          (l) =>
            `<p class="small" style="padding:10px 0;border-bottom:1px solid var(--line)"><span class="muted">${l.time}</span> · ${esc(l.text)}</p>`,
        )
        .join("") ||
        '<p class="muted small">Simulate a cancellation to start the flow.</p>',
      "Saved across refreshes",
    )}</div>${panel("The value of filling the gap", `<div class="notice amber"><b>Illustrative report scenario — not real operational results.</b><br>20 original bookings − 3 cancellations = 17 attendees. Two successful replacements bring the total to 19.</div><div class="compare"><div class="compare-box"><p class="small muted">WITHOUT TIMELY REPLACEMENT</p><b>85%</b><div class="progress-line"><span style="width:85%;background:#b8bdb3"></span></div><p class="small">17 / 20 attendees · 3 empty places</p></div><div class="compare-box after"><p class="small muted">WITH AUTOMATIC WAITLIST</p><b>${state.caseStep === 2 ? "95" : state.caseStep === 1 ? "90" : "85"}%</b><div class="progress-line"><span style="width:${85 + state.caseStep * 5}%"></span></div><p class="small">${17 + state.caseStep} / 20 attendees · ${state.caseStep} replacements confirmed</p></div></div><div class="row wrap" style="margin-top:20px">${button(state.caseStep < 2 ? "Simulate next replacement" : "2 replacements confirmed", "case-next", "primary", state.caseStep === 2 ? "disabled" : "")}${button("Restart scenario", "case-reset")}<span class="small muted">Independent teaching scenario; live bookings above stay separate.</span></div>`, "Capacity 20 · Potential improvement: +10 percentage points")}`
  );
}
function managerBookings() {
  return (
    head("Bookings", "Shared booking records and session check-ins.") +
    panel(
      "Member M1001 · Alex Morgan",
      `<div class="table-wrap"><table><thead><tr><th>Class</th><th>Session</th><th>Status</th><th>Actions</th></tr></thead><tbody>${state.bookings
        .map((b) => {
          const c = classBy(b.classId);
          return `<tr><td>${c.name}${b.historical ? " (previous session)" : ""}</td><td>${b.historical ? "8 Dec" : day(c)} · ${c.time}</td><td>${badge(b.status)} ${b.checked ? badge("Checked in") : ""}</td><td>${b.status === "Confirmed" ? button("Cancel", "cancel:" + c.id, "sm") + " " + button("Check In", "checkin:" + c.id, "sm", b.checked ? "disabled" : "") : b.status === "Spot Available" ? button("Confirm Spot", "confirm:" + c.id + ":me", "primary sm") : b.status === "Waitlisted" ? button("Leave Waitlist", "leave:" + c.id, "sm") : "—"}</td></tr>`;
        })
        .join("")}</tbody></table></div>`,
      "All other confirmed members are represented as aggregate simulated counts",
    ) +
    `<div style="margin-top:22px">${panel("Session booking totals", occupancy(), "Changes here are reflected in the Member Portal and Overview")}</div>`
  );
}
function members() {
  return (
    head(
      "Your member community",
      "128 active fictional members · Showing three illustrative profiles.",
    ) +
    panel(
      "Member directory",
      `<input id="member-search" class="search" placeholder="Search by member ID or name" aria-label="Search members" style="width:100%;margin-bottom:18px"><div class="table-wrap"><table><thead><tr><th>Member</th><th>Name</th><th>Plan</th><th>Last visit</th><th>Status</th><th>Action</th></tr></thead><tbody>${[
        ["M1001", state.profile.name, "2 days ago"],
        ["M1024", "Taylor Reed", "21 days ago"],
        ["M1086", "Jordan Park", "16 days ago"],
      ]
        .map(
          ([id, n, last]) =>
            `<tr data-member="${esc((id + " " + n).toLowerCase())}"><td>${id}</td><td>${esc(n)}</td><td>Premium</td><td>${last}</td><td>${badge("Active")}</td><td>${button("Review", "review:" + id, "sm")}</td></tr>`,
        )
        .join(
          "",
        )}</tbody></table><p id="member-empty" class="muted" hidden>No matching members.</p></div>`,
    )
  );
}
function security() {
  const permissions = [
    [
      "Own profile & bookings",
      "Own only",
      "—",
      "Booking only",
      "Operational",
      "Access control",
    ],
    [
      "Class attendance",
      "Own only",
      "Assigned classes",
      "All classes",
      "All classes",
      "System only",
    ],
    [
      "Member information",
      "Own only",
      "Assigned roster",
      "Basic details",
      "Operational",
      "Maintenance only",
    ],
    ["Analytics & retention", "—", "—", "—", "Full access", "System health"],
    ["Roles & permissions", "—", "—", "—", "Review", "Manage"],
  ];
  return (
    head(
      "Designed around trust",
      "Role-based access, accountable actions, and layered protection.",
    ) +
    `<div class="notice">${icon("shield-check")} <b>Security demonstration.</b> This static prototype illustrates RBAC, MFA and backups. It does not provide server-enforced authorisation, password protection or encrypted storage.</div><div class="stats">${stat("Manager MFA", "Enabled", "Simulated verification required", "shield-check")}${stat("Backup status", "Healthy", "Demo backup · today 08:00", "database-backup")}${stat("Access roles", "5", "Least-privilege model", "key-round")}${stat("Security alerts", "0", "Illustrative activity log", "lock-keyhole")}</div>${panel("Role-based access control", `<div class="table-wrap"><table><thead><tr>${["Permission", "Member", "Trainer", "Receptionist", "Manager", "IT Administrator"].map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${permissions.map((row) => `<tr>${row.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`, "Role descriptions for the proposed production system")}<div class="dashboard-grid" style="margin-top:22px">${panel(
      "Security activity log",
      state.logs
        .slice(0, 8)
        .map(
          (l) =>
            `<div class="settings-row"><p class="small">${esc(l.text)}</p><span class="muted small">${l.time}</span></div>`,
        )
        .join(""),
    )}${panel("Login history", `<div class="settings-row"><div><h3>Jamie Lee · Manager</h3><p>Demo browser · MFA verified</p></div>${badge("Success")}</div><div class="settings-row"><div><h3>Alex Morgan · Member</h3><p>Demo browser · local session</p></div>${badge("Success")}</div><div class="notice" style="margin-top:20px">Backup policy example: daily encrypted backup; restricted restore access; periodic recovery tests. No actual backups are created by this demo.</div>`)}</div>`
  );
}
function settings() {
  return (
    head(
      "Workspace settings",
      "Keep your demonstration ready for the next walkthrough.",
    ) +
    `<div class="dashboard-grid">${panel("Demo workspace", settingRow("Operational notifications", "Store your preference in this browser.", `<button class="toggle ${state.settings.notifications ? "on" : ""}" role="switch" aria-checked="${state.settings.notifications}" aria-label="Operational notifications" data-action="workspace-toggle"></button>`) + settingRow("Automatic waitlist", "FIFO invitations · 10-minute reservation window", badge("Always enabled")) + settingRow("Demo data", "Reset all bookings, preferences and scenario progress.", button("Reset Demo Data", "reset", "danger sm")) + settingRow("Export local data", "Download the shared demo dataset.", button("Export JSON", "export-all", "sm")))}${panel("About this prototype", '<p class="muted">FitSmart · PISDM individual assignment<br>Kaplan Singapore<br><br>HTML, CSS and JavaScript. LocalStorage persistence. Fictional members and simulated AI outputs.<br><br>Demonstration week: 14–17 December 2026.<br>Timezone: Asia/Singapore.</p>')}</div>`
  );
}
function openModal(html, type = "generic") {
  lastFocus = document.activeElement;
  modalType = type;
  $("#modal-root").innerHTML =
    `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-label="${type === "offer" ? "A spot is available" : type === "mfa" ? "Multi-Factor Authentication" : "FitSmart dialog"}"><button class="icon-btn close" data-action="close" aria-label="Close dialog">${icon("x")}</button>${html}</section></div>`;
  icons();
  $(".modal button")?.focus();
  updateTimers();
}
function closeModal() {
  modalType = "";
  $("#modal-root").innerHTML = "";
  lastFocus?.isConnected && lastFocus.focus();
}
function offer(c) {
  const i = c.invites.find((i) => i.member === "me");
  if (!i) return;
  openModal(
    `<div class="modal-icon">${icon("ticket-check")}</div><h2>A spot is available!</h2><p>A place has become available in your ${c.name} class.</p><p><b>${day(c)} · ${c.time}</b><br>Please confirm within 10 minutes. Your place is temporarily reserved.</p><div class="timer" data-countdown="${i.expires}"></div><div class="actions">${button("Decline", "decline:" + c.id + ":me")}${button("Confirm Spot", "confirm:" + c.id + ":me", "primary")}</div>`,
    "offer",
  );
}
function mfa() {
  openModal(
    `<div class="modal-icon">${icon("shield-check")}</div><h2>One more step</h2><p>Multi-Factor Authentication protects management access. Enter the simulated code <b>246810</b>.</p><form id="mfa-form"><label class="form-field">Verification code<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="6-digit code" autocomplete="off"></label><p id="mfa-error" style="color:#b44b48;margin-top:12px" role="alert"></p><div class="actions"><button class="btn primary" type="submit">Verify & continue</button></div></form>`,
    "mfa",
  );
}
function signIn(role) {
  if (role === "manager") {
    mfa();
    return;
  }
  state.role = "member";
  page = "dashboard";
  persist();
  closeModal();
  render();
  const c = state.classes.find((c) => c.invites.some((i) => i.member === "me"));
  if (c) offer(c);
}
function book(c) {
  if (state.role !== "member") return;
  const old = booking(c);
  if (
    old &&
    ["Confirmed", "Waitlisted", "Spot Available", "Completed"].includes(
      old.status,
    )
  ) {
    toast("You already have a place or a waitlist entry.");
    return;
  }
  const status =
    available(c) > 0 && !c.queue.length ? "Confirmed" : "Waitlisted";
  if (old) {
    old.status = status;
    delete old.checked;
  } else state.bookings.push({ classId: c.id, status });
  if (status === "Confirmed") c.confirmed++;
  else c.queue.push("me");
  logEvent(`${c.name}: M1001 ${status.toLowerCase()}`);
  persist();
  closeModal();
  render();
  toast(
    status === "Confirmed"
      ? "You’re booked. See you in class!"
      : "You’re on the waitlist. We’ll invite you when a place opens.",
  );
}
function simulate(c) {
  const own = ["Confirmed", "Completed"].includes(booking(c)?.status) ? 1 : 0;
  if (c.confirmed <= own) {
    toast("No other confirmed bookings to cancel.");
    return;
  }
  c.confirmed--;
  c.checked = Math.min(c.checked, c.confirmed);
  logEvent(`${c.name}: a simulated member cancelled`);
  inviteNext(c);
  persist();
  closeModal();
  render();
  toast("Cancellation processed. The next waiting member has been invited.");
  if (state.role === "member" && c.invites.some((i) => i.member === "me"))
    offer(c);
}
function manage(c) {
  openModal(
    `<h2>${c.name}</h2><p>${day(c)} · ${c.time}<br>${c.confirmed} confirmed / ${c.capacity} capacity · ${available(c)} available · ${c.queue.length} waiting · ${c.invites.length} reserved</p><div class="notice">Cancelling an aggregate booking immediately invites the first queued member. Reserved places cannot be booked by someone else.</div><div class="actions">${button("View waitlist", "navigate:waitlist")}${button("Cancel one booking", "simulate:" + c.id, "primary")}</div>`,
  );
}
function download(name, data, type = "application/json") {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Your demo data export is ready.");
}
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-page]");
  if (nav) {
    page = nav.dataset.page;
    closeModal();
    render();
    window.scrollTo(0, 0);
    return;
  }
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const [a, id, member] = el.dataset.action.split(":");
  const c = classBy(id);
  switch (a) {
    case "navigate":
      page = id;
      closeModal();
      render();
      window.scrollTo(0, 0);
      break;
    case "menu":
      $(".sidebar").classList.toggle("open");
      break;
    case "close":
      closeModal();
      break;
    case "login":
      state.remember = !!$('[name="remember"]')?.checked;
      signIn(id);
      break;
    case "switch":
      if (state.role === "manager") signIn("member");
      else mfa();
      break;
    case "signout":
      state.role = null;
      persist();
      closeModal();
      render();
      break;
    case "password": {
      const input = $('[name="password"]');
      input.type = input.type === "password" ? "text" : "password";
      el.setAttribute(
        "aria-label",
        input.type === "password" ? "Show password" : "Hide password",
      );
      el.innerHTML = icon(input.type === "password" ? "eye" : "eye-off");
      icons();
      break;
    }
    case "forgot":
      openModal(
        "<h2>Demo account access</h2><p>No reset email is sent in this prototype. Use either demo account button to continue, or sign in with the demo password <b>demo1234</b>.</p>" +
          button("Back to sign in", "close", "primary"),
      );
      break;
    case "book":
      book(c);
      break;
    case "detail":
      openModal(
        `<img src="${photo(c.id)}" alt="${c.category} class"><span class="badge">${c.category}</span><h2>${c.name}</h2><p>Build confidence with a guided ${c.duration}-minute session led by ${c.trainer}. All experience levels are welcome. Bring water, a towel, and comfortable training shoes.</p><p><b>${day(c)} · ${c.time} SGT</b><br>Studio ${c.id === "strength" ? "02" : "01"} · ${c.confirmed} / ${c.capacity} booked · ${available(c)} available</p><div class="actions">${state.role === "manager" ? button("Manage class", "manage:" + c.id, "primary") : booking(c) && ["Confirmed", "Waitlisted", "Spot Available", "Completed"].includes(booking(c).status) ? button("View my booking", "navigate:bookings", "primary") : button(available(c) > 0 ? "Book Now" : "Join Waitlist", "book:" + c.id, "primary")}</div>`,
      );
      break;
    case "why":
      openModal(
        `<div class="modal-icon">${icon("sparkles")}</div><h2>Why this class?</h2><p>${recommendation(c)}</p><div class="notice">This is an explainable, rules-based simulation using your selected preferences and demo booking history. No AI API or sensitive health information is used.</div>${button("Manage preferences", "navigate:profile")}`,
      );
      break;
    case "hide":
      state.hidden.push(id);
      persist();
      render();
      toast("Recommendation hidden.");
      break;
    case "tab":
      tab = id;
      render();
      break;
    case "clear-filters":
      filter = {
        search: "",
        category: "All classes",
        time: "Any time",
        availability: "All availability",
        date: "",
      };
      render();
      break;
    case "cancel":
      openModal(
        `<h2>Cancel your booking?</h2><p>Your place in ${c.name} will be released. The next waiting member will receive an invitation.</p><div class="actions">${button("Keep booking", "close")}${button("Cancel Booking", "cancel-confirm:" + id, "danger")}</div>`,
      );
      break;
    case "cancel-confirm": {
      const b = booking(c);
      if (b?.status !== "Confirmed") {
        closeModal();
        return;
      }
      b.status = "Cancelled";
      c.confirmed--;
      if (b.checked) {
        c.checked--;
        delete b.checked;
      }
      c.checked = Math.min(c.checked, c.confirmed);
      inviteNext(c);
      persist();
      closeModal();
      render();
      toast("Booking cancelled. The waitlist has been updated.");
      break;
    }
    case "leave": {
      c.queue = c.queue.filter((m) => m !== "me");
      const b = booking(c);
      if (b?.status === "Waitlisted") b.status = "Cancelled";
      persist();
      render();
      toast("You have left the waitlist.");
      break;
    }
    case "checkin": {
      const b = booking(c);
      if (b?.status === "Confirmed" && !b.checked) {
        b.checked = true;
        b.status = "Completed";
        c.checked++;
        logEvent(`${c.name}: M1001 checked in (demo)`);
        persist();
        render();
        toast("Demo check-in recorded. Attendance updated.");
      }
      break;
    }
    case "simulate":
      simulate(c);
      break;
    case "offer":
      offer(c);
      break;
    case "confirm":
    case "decline":
      expireInvites();
      if (settle(c, member, a === "confirm")) {
        closeModal();
        render();
        toast(
          a === "confirm"
            ? "Place confirmed. All booking totals are updated."
            : "Invitation declined. The next member has been invited.",
        );
      } else {
        closeModal();
        render();
        toast("This invitation has expired or has already been handled.");
      }
      break;
    case "manage":
      manage(c);
      break;
    case "toggle":
      state.profile[id] = !state.profile[id];
      persist();
      render();
      toast("Preference saved.");
      break;
    case "workspace-toggle":
      state.settings.notifications = !state.settings.notifications;
      persist();
      render();
      break;
    case "change-password":
      openModal(
        '<h2>Change demo password</h2><p>This is a security workflow demonstration. No password is stored or changed. Please use fictional values only.</p><form id="password-form"><label class="form-field">New fictional password<input name="new" type="password" minlength="8" required></label><label class="form-field" style="margin-top:15px">Confirm fictional password<input name="confirm" type="password" minlength="8" required></label><p id="password-error" role="alert" style="color:#b44b48"></p><div class="actions"><button class="btn primary">Simulate password change</button></div></form>',
      );
      break;
    case "export":
      download(
        "fitsmart-my-data.json",
        JSON.stringify(
          {
            memberId: "M1001",
            profile: state.profile,
            bookings: state.bookings,
          },
          null,
          2,
        ),
      );
      break;
    case "export-all":
      download("fitsmart-demo-data.json", JSON.stringify(state, null, 2));
      break;
    case "report": {
      const rows = [
        "Class,Capacity,Confirmed,Available,Waiting,Invitations,Check-ins",
        ...state.classes.map((c) =>
          [
            c.name,
            c.capacity,
            c.confirmed,
            available(c),
            c.queue.length,
            c.invites.length,
            c.checked,
          ].join(","),
        ),
      ];
      download("fitsmart-simulated-report.csv", rows.join("\n"), "text/csv");
      break;
    }
    case "review":
      openModal(
        `<h2>Member ${esc(id)}</h2><p>${id === "M1001" ? esc(state.profile.name) + " · Active premium member" : `Attendance fell from ${id === "M1024" ? "10 to 4" : "9 to 5"} sessions compared with the previous month. Last visit: ${id === "M1024" ? "21" : "16"} days ago.`}</p><div class="notice">An attendance decline is an observation, not a diagnosis or a reason for automated action. Staff should consider context and member preferences.</div><div class="actions">${button("Close", "close")}${button("Contact Member", "contact:" + id, "primary")}</div>`,
      );
      break;
    case "contact":
      openModal(
        `<h2>Contact ${esc(id)}</h2><p>Review this suggested message. This demo records your decision locally and does not send email.</p><div class="notice">Hi there, we hope you’re doing well. If you’d like help finding a class that fits your schedule, our team is here for you. No pressure — we’d love to support your next step.</div><div class="actions">${button("Cancel", "close")}${button("Record contact decision", "contact-confirm:" + id, "primary")}</div>`,
      );
      break;
    case "contact-confirm":
      if (!state.contacts.includes(id)) state.contacts.push(id);
      logEvent(`Staff approved demo outreach to ${id}; no message sent`);
      persist();
      closeModal();
      render();
      toast("Staff decision recorded. No message was sent.");
      break;
    case "dismiss":
      state.dismissed.push(id);
      persist();
      render();
      toast("Alert dismissed.");
      break;
    case "case-next":
      state.caseStep = Math.min(2, state.caseStep + 1);
      persist();
      render();
      toast("Simulated replacement confirmed.");
      break;
    case "case-reset":
      state.caseStep = 0;
      persist();
      render();
      break;
    case "reset":
      openModal(
        '<h2>Reset demo data?</h2><p>This clears local demo bookings, preferences and activity. The initial 20-person Strength Training class and six-person waitlist will be restored.</p><div class="actions">' +
          button("Keep my data", "close") +
          button("Reset Demo Data", "reset-confirm", "danger") +
          "</div>",
      );
      break;
    case "reset-confirm": {
      const role = state.role;
      state = initialData();
      state.role = role;
      persist();
      closeModal();
      render();
      toast("Demo data restored.");
      break;
    }
    case "notifications": {
      const offers = state.classes.filter((c) =>
        c.invites.some((i) => i.member === "me"),
      );
      openModal(
        `<h2>Notifications</h2>${offers.length ? offers.map((c) => `<div class="notice">A spot is reserved in ${c.name}. ${button("Review invitation", "offer:" + c.id, "sm")}</div>`).join("") : "<p>You’re all caught up. New waitlist invitations will appear here.</p>"}`,
      );
      break;
    }
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  switch (e.target.id) {
    case "login-form":
      if (
        !["alex.morgan@example.com", "manager@example.com"].includes(
          f.get("email"),
        ) ||
        f.get("password") !== "demo1234"
      ) {
        toast("Use the displayed demo credentials or a demo account button.");
        return;
      }
      state.remember = f.get("remember") === "on";
      signIn(f.get("email").startsWith("manager") ? "manager" : "member");
      break;
    case "mfa-form":
      if (f.get("code") !== "246810") {
        $("#mfa-error").textContent =
          "Incorrect demo code. Please enter 246810.";
        return;
      }
      state.role = "manager";
      page = "overview";
      logEvent("Manager MFA verified (simulated)");
      persist();
      closeModal();
      render();
      toast("Management access verified.");
      break;
    case "profile-form":
      state.profile = {
        ...state.profile,
        name: f.get("name").trim() || "Alex Morgan",
        email: f.get("email"),
        goal: f.get("goal"),
        time: f.get("time"),
        types: f.getAll("types"),
      };
      persist();
      render();
      toast("Profile and fitness preferences saved.");
      break;
    case "password-form":
      if (f.get("new") !== f.get("confirm")) {
        $("#password-error").textContent =
          "The fictional passwords do not match.";
        return;
      }
      logEvent("Member completed simulated password change");
      persist();
      closeModal();
      toast("Password change workflow complete. No password was stored.");
      break;
  }
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.filter && e.target.dataset.filter !== "search") {
    filter[e.target.dataset.filter] = e.target.value;
    render();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.dataset.filter === "search") {
    const value = e.target.value,
      pos = e.target.selectionStart;
    filter.search = value;
    render();
    const input = $('[data-filter="search"]');
    input.focus();
    input.setSelectionRange(pos, pos);
  }
  if (e.target.id === "member-search") {
    const q = e.target.value.toLowerCase();
    let found = 0;
    document.querySelectorAll("[data-member]").forEach((r) => {
      r.hidden = !r.dataset.member.includes(q);
      if (!r.hidden) found++;
    });
    $("#member-empty").hidden = !!found;
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
  if (
    (e.key === "Enter" || e.key === " ") &&
    e.target.matches(".class-photo")
  ) {
    e.preventDefault();
    e.target.click();
  }
  if (e.key === "Tab" && $(".modal")) {
    const nodes = [
        ...$(".modal").querySelectorAll("button:not(:disabled),input,a,select"),
      ],
      first = nodes[0],
      last = nodes.at(-1);
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-backdrop")) closeModal();
});
function updateTimers() {
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const n = Math.max(
      0,
      Math.ceil((Number(el.dataset.countdown) - Date.now()) / 1000),
    );
    el.textContent = `${Math.floor(n / 60)
      .toString()
      .padStart(2, "0")}:${(n % 60).toString().padStart(2, "0")}`;
  });
}
setInterval(() => {
  if (expireInvites()) {
    if (modalType === "offer") closeModal();
    render();
    toast("Reservation expired. The next waiting member was invited.");
  }
  updateTimers();
}, 1000);
window.addEventListener("storage", (e) => {
  if (e.key === STORE_KEY) {
    state = readData();
    closeModal();
    render();
  }
});
render();
if (state.role === "member") {
  const c = state.classes.find((c) => c.invites.some((i) => i.member === "me"));
  if (c) offer(c);
}
