// Saved page: bookmarked cards grouped by category.

const wrap = document.getElementById("saved-groups");
const empty = document.getElementById("saved-empty");
const summary = document.getElementById("saved-summary");

function render() {
  const ids = getSaved();
  const items = ITEMS.filter(i => ids.includes(i.id));
  wrap.innerHTML = "";

  CATEGORIES.forEach(cat => {
    let group = items.filter(i => i.category === cat.id);
    if (!group.length) return;
    if (cat.id === "competitions") group = sortCompetitions(group);

    const section = document.createElement("section");
    section.className = "saved-group";
    const h = document.createElement("h2");
    h.textContent = cat.name + " (" + group.length + ")";
    section.appendChild(h);

    const grid = document.createElement("div");
    grid.className = "card-grid";
    group.forEach(item => grid.appendChild(buildCard(item, {
      showCategory: false,
      onToggle: (it, nowSaved) => { if (!nowSaved) render(); }
    })));
    section.appendChild(grid);
    wrap.appendChild(section);
  });

  const upcoming = items.filter(i => i.category === "competitions" && daysUntil(i.date) !== null && daysUntil(i.date) >= 0);
  summary.textContent = items.length
    ? `${items.length} saved item${items.length === 1 ? "" : "s"}` + (upcoming.length ? ` · ${upcoming.length} upcoming deadline${upcoming.length === 1 ? "" : "s"}` : "")
    : "";
  empty.style.display = items.length ? "none" : "block";
  document.getElementById("clear-all").style.display = items.length ? "inline-block" : "none";
}

document.getElementById("clear-all").addEventListener("click", () => {
  Store.set("saved", []);
  updateSavedCount();
  render();
  showToast("All saved items removed");
});

render();
