// Home page: field cards with counts and the next deadline.

const grid = document.getElementById("field-grid");

FIELDS.forEach(f => {
  const items = ITEMS.filter(i => i.field === f.id);
  const count = cat => items.filter(i => i.category === cat).length;
  const next = sortCompetitions(items.filter(i => i.category === "competitions"))
    .find(i => daysUntil(i.date) !== null && daysUntil(i.date) >= 0);

  const a = document.createElement("a");
  a.className = "card field-card";
  a.href = "explore.html?field=" + f.id;
  a.style.setProperty("--accent", f.color);

  const icon = document.createElement("div");
  icon.className = "field-icon";
  icon.textContent = f.icon;
  const h = document.createElement("h3");
  h.textContent = f.name;
  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = f.desc;
  const counts = document.createElement("div");
  counts.className = "counts";
  counts.textContent = `${count("competitions")} competitions · ${count("research")} trends · ${count("issues")} issues`;
  const nextEl = document.createElement("div");
  nextEl.className = "next-deadline";
  if (next) {
    const d = document.createElement("span");
    d.style.whiteSpace = "nowrap";
    d.textContent = "(" + ddayBadge(next).text + ")";
    nextEl.append("Next: " + next.title + " ", d);
  } else {
    nextEl.textContent = "No upcoming dates yet";
  }

  a.append(icon, h, p, counts, nextEl);
  grid.appendChild(a);
});

document.getElementById("total-items").textContent = ITEMS.length;
