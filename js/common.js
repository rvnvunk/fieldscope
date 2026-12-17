// Shared helpers for every page.

const Store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem("fieldscope_" + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("fieldscope_" + key, JSON.stringify(value));
    } catch (e) {
      // Storage may be blocked. The page still works, it just will not remember.
    }
  }
};

function getField(id) {
  return FIELDS.find(f => f.id === id);
}

// ---------- Bookmarks ----------
function getSaved() {
  const ids = Store.get("saved", []);
  return Array.isArray(ids) ? ids.filter(id => ITEMS.some(i => i.id === id)) : [];
}
function isSaved(id) {
  return getSaved().includes(id);
}
function toggleSaved(id) {
  const ids = getSaved();
  const idx = ids.indexOf(id);
  if (idx >= 0) ids.splice(idx, 1); else ids.push(id);
  Store.set("saved", ids);
  updateSavedCount();
  return idx < 0; // true if now saved
}
function updateSavedCount() {
  const el = document.getElementById("saved-count");
  if (!el) return;
  const n = getSaved().length;
  el.textContent = n;
  el.style.display = n ? "inline-block" : "none";
}

// ---------- Dates ----------
function todayMidnight() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
// Days from today to the date. Negative means the date has passed.
function daysUntil(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  return Math.round((target - todayMidnight()) / 86400000);
}
function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
// Returns { text, cls } for the D-day badge.
function ddayBadge(item) {
  const n = daysUntil(item.date);
  if (n === null) return { text: "TBA", cls: "tba" };
  if (n < 0) return { text: "Closed", cls: "closed" };
  if (n === 0) return { text: "D-DAY", cls: "urgent" };
  return { text: "D-" + n, cls: n <= 7 ? "urgent" : (n <= 30 ? "soon" : "open") };
}
// Sort competitions: open ones by nearest date, then TBA, then closed (most recent first).
function sortCompetitions(list) {
  const rank = i => {
    const n = daysUntil(i.date);
    if (n === null) return 1;
    return n < 0 ? 2 : 0;
  };
  return [...list].sort((a, b) => {
    const ra = rank(a), rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 0) return daysUntil(a.date) - daysUntil(b.date);
    if (ra === 2) return daysUntil(b.date) - daysUntil(a.date);
    return 0;
  });
}

// ---------- Card ----------
// Builds a card element. All text is set with textContent, never as HTML.
function buildCard(item, opts = {}) {
  const field = getField(item.field);
  const card = document.createElement("article");
  card.className = "card item-card";
  card.style.setProperty("--accent", field.color);

  const top = document.createElement("div");
  top.className = "card-top";
  const label = document.createElement("span");
  label.className = "field-label";
  label.textContent = field.icon + " " + field.name + (opts.showCategory ? " · " + CATEGORIES.find(c => c.id === item.category).name : "");
  top.appendChild(label);

  if (item.category === "competitions") {
    const b = ddayBadge(item);
    const badge = document.createElement("span");
    badge.className = "dday " + b.cls;
    badge.textContent = b.text;
    top.appendChild(badge);
  }
  card.appendChild(top);

  const h = document.createElement("h3");
  h.textContent = item.title;
  card.appendChild(h);

  if (item.category === "competitions") {
    const d = document.createElement("p");
    d.className = "date-line";
    d.textContent = item.date ? item.dateLabel + ": " + formatDate(item.date) : item.dateLabel;
    card.appendChild(d);
  }

  const p = document.createElement("p");
  p.className = "summary";
  p.textContent = item.summary;
  card.appendChild(p);

  const tags = document.createElement("div");
  tags.className = "tags";
  item.tags.forEach(t => {
    const tag = document.createElement(opts.onTag ? "button" : "span");
    tag.className = "tag";
    tag.textContent = "#" + t;
    if (opts.onTag) {
      tag.type = "button";
      tag.title = "Search for " + t;
      tag.addEventListener("click", () => opts.onTag(t));
    }
    tags.appendChild(tag);
  });
  card.appendChild(tags);

  const foot = document.createElement("div");
  foot.className = "card-foot";
  const link = document.createElement("a");
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "source-link";
  link.textContent = "Source: " + item.source + " ↗";
  foot.appendChild(link);

  const save = document.createElement("button");
  save.type = "button";
  save.className = "save-btn";
  const paint = () => {
    const on = isSaved(item.id);
    save.classList.toggle("on", on);
    save.textContent = on ? "★ Saved" : "☆ Save";
    save.setAttribute("aria-pressed", on ? "true" : "false");
    save.setAttribute("aria-label", (on ? "Remove from saved: " : "Save: ") + item.title);
  };
  paint();
  save.addEventListener("click", () => {
    const nowSaved = toggleSaved(item.id);
    paint();
    showToast(nowSaved ? "Saved" : "Removed from saved");
    if (opts.onToggle) opts.onToggle(item, nowSaved);
  });
  foot.appendChild(save);
  card.appendChild(foot);
  return card;
}

// ---------- Toast ----------
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

// ---------- Nav ----------
document.addEventListener("DOMContentLoaded", () => {
  updateSavedCount();
  const btn = document.querySelector(".menu-btn");
  const links = document.querySelector(".nav-links");
  if (btn && links) {
    btn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
});
