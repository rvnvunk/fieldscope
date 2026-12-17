// Explore page: field filter, category tabs, search.

const params = new URLSearchParams(location.search);
const validField = id => FIELDS.some(f => f.id === id);
const validTab = id => CATEGORIES.some(c => c.id === id);

// URL first, then last visit, then defaults.
let state = {
  field: validField(params.get("field")) ? params.get("field") : (validField(Store.get("lastField")) ? Store.get("lastField") : "ai"),
  tab: validTab(params.get("tab")) ? params.get("tab") : (validTab(Store.get("lastTab")) ? Store.get("lastTab") : "competitions"),
  q: params.get("q") || ""
};

const fieldBar = document.getElementById("field-bar");
const tabBar = document.getElementById("tab-bar");
const search = document.getElementById("search");
const list = document.getElementById("card-list");
const empty = document.getElementById("empty");
const resultInfo = document.getElementById("result-info");
const heading = document.getElementById("field-heading");

search.value = state.q;

function matches(item, q) {
  if (!q) return true;
  const text = (item.title + " " + item.summary + " " + item.tags.join(" ") + " " + item.source).toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every(word => text.includes(word));
}

function saveState() {
  Store.set("lastField", state.field);
  Store.set("lastTab", state.tab);
  const p = new URLSearchParams({ field: state.field, tab: state.tab });
  if (state.q) p.set("q", state.q);
  history.replaceState(null, "", "?" + p.toString());
}

function renderFields() {
  fieldBar.innerHTML = "";
  FIELDS.forEach(f => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "field-btn" + (f.id === state.field ? " active" : "");
    b.style.setProperty("--accent", f.color);
    b.textContent = f.icon + " " + f.name;
    b.setAttribute("aria-pressed", f.id === state.field ? "true" : "false");
    b.addEventListener("click", () => { state.field = f.id; render(); });
    fieldBar.appendChild(b);
  });
}

function renderTabs() {
  tabBar.innerHTML = "";
  CATEGORIES.forEach(c => {
    const count = ITEMS.filter(i => i.field === state.field && i.category === c.id && matches(i, state.q)).length;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tab" + (c.id === state.tab ? " active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", c.id === state.tab ? "true" : "false");
    b.textContent = c.name + " ";
    const n = document.createElement("span");
    n.className = "count";
    n.textContent = count;
    b.appendChild(n);
    b.addEventListener("click", () => { state.tab = c.id; render(); });
    tabBar.appendChild(b);
  });
}

function renderList() {
  let items = ITEMS.filter(i => i.field === state.field && i.category === state.tab && matches(i, state.q));
  if (state.tab === "competitions") items = sortCompetitions(items);

  list.innerHTML = "";
  items.forEach(item => list.appendChild(buildCard(item, { onTag: tag => { search.value = tag; state.q = tag; render(); } })));

  const field = getField(state.field);
  const cat = CATEGORIES.find(c => c.id === state.tab);
  heading.textContent = field.icon + " " + field.name;
  heading.style.color = field.color;
  document.getElementById("field-desc").textContent = field.desc;

  resultInfo.textContent = state.q
    ? `${items.length} result${items.length === 1 ? "" : "s"} for "${state.q}" in ${cat.name}`
    : `${items.length} item${items.length === 1 ? "" : "s"} in ${cat.name}` + (state.tab === "competitions" ? " · sorted by closest date" : "");

  empty.style.display = items.length ? "none" : "block";
  document.getElementById("clear-search").style.display = state.q ? "inline-block" : "none";
}

function render() {
  renderFields();
  renderTabs();
  renderList();
  saveState();
}

let timer;
search.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => { state.q = search.value.trim(); renderTabs(); renderList(); saveState(); }, 150);
});
document.getElementById("search-form").addEventListener("submit", e => e.preventDefault());
document.getElementById("clear-search").addEventListener("click", () => {
  search.value = "";
  state.q = "";
  render();
  search.focus();
});

render();
