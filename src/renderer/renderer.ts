import { resolveNavigation } from "./navigation";

type Tab = { id: number; title: string; url: string; view: Electron.WebviewTag };
type Entry = { title: string; url: string; time: number };
const $ = (id: string) => {
  const node = document.getElementById(id);
  if (!node) throw new Error("Missing UI element: " + id);
  return node;
};
const address = $("address") as HTMLInputElement;
const home = $("homeview");
const browser = $("browser");
const views = $("webviews");
const errorPanel = $("load-error");
const tabsNode = $("tabs");
const panel = $("panel");
const panelContent = $("panel-content");
let tabs: Tab[] = [];
let activeId = 0;
let nextId = 1;
let activePanel = "";
const read = (key: string): Entry[] => {
  try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
};
const write = (key: string, value: Entry[]) => localStorage.setItem(key, JSON.stringify(value.slice(0, 500)));
const active = () => tabs.find(tab => tab.id === activeId);
const setPage = (showBrowser: boolean) => {
  home.classList.toggle("hidden", showBrowser);
  browser.classList.toggle("hidden", !showBrowser);
  if (!showBrowser) panel.classList.add("hidden");
};
function renderTabs() {
  tabsNode.replaceChildren();
  for (const tab of tabs) {
    const item = document.createElement("button");
    item.className = "tab" + (tab.id === activeId ? " selected" : "");
    item.title = tab.url || "Новая вкладка";
    const label = document.createElement("span");
    label.textContent = tab.title || "Новая вкладка";
    const close = document.createElement("i");
    close.textContent = "×";
    close.title = "Закрыть вкладку";
    close.addEventListener("click", event => { event.stopPropagation(); closeTab(tab.id); });
    item.append(label, close);
    item.addEventListener("click", () => activate(tab.id));
    tabsNode.append(item);
  }
}
function activate(id: number) {
  activeId = id;
  for (const tab of tabs) tab.view.classList.toggle("current", tab.id === id);
  const tab = active();
  if (!tab) { setPage(false); address.value = ""; renderTabs(); return; }
  address.value = tab.url;
  setPage(true);
  renderTabs();
}
function createTab(url = "") {
  const id = nextId++;
  const view = document.createElement("webview") as Electron.WebviewTag;
  view.className = "webview";
  view.setAttribute("allowpopups", "");
  view.setAttribute("webpreferences", "contextIsolation=yes,nodeIntegration=no,sandbox=yes");
  views.append(view);
  const tab: Tab = { id, title: "Новая вкладка", url: "", view };
  tabs.push(tab);
  view.addEventListener("page-title-updated", event => {
    tab.title = event.title || tab.url || "Страница";
    if (activeId === id) document.title = tab.title + " — RootFox";
    renderTabs();
  });
  const remember = (raw: string) => {
    tab.url = raw;
    if (activeId === id) address.value = raw;
    if (/^https?:/i.test(raw)) {
      const history = read("rootfox-history");
      history.unshift({ title: tab.title, url: raw, time: Date.now() });
      write("rootfox-history", history.filter((item, index) => history.findIndex(x => x.url === item.url) === index));
    }
    renderTabs();
  };
  view.addEventListener("did-navigate", event => remember(event.url));
  view.addEventListener("did-navigate-in-page", event => remember(event.url));
  view.addEventListener("did-start-loading", () => { if (activeId === id) errorPanel.classList.add("hidden"); });
  view.addEventListener("did-fail-load", event => {
    if (activeId === id && event.isMainFrame && event.errorCode !== -3) errorPanel.classList.remove("hidden");
  });
  view.addEventListener("did-finish-load", () => { if (activeId === id) errorPanel.classList.add("hidden"); });
  activate(id);
  if (url) navigate(url, id);
  return tab;
}
function closeTab(id: number) {
  const index = tabs.findIndex(tab => tab.id === id);
  if (index < 0) return;
  tabs[index].view.remove();
  tabs.splice(index, 1);
  if (!tabs.length) { createTab(); setPage(false); return; }
  if (activeId === id) activate(tabs[Math.max(0, index - 1)].id);
  else renderTabs();
}
function navigate(raw: string, id = activeId) {
  const url = resolveNavigation(raw);
  if (!url) { address.setCustomValidity("Введите адрес сайта или поисковый запрос."); address.reportValidity(); return; }
  address.setCustomValidity("");
  let tab = tabs.find(item => item.id === id);
  if (!tab) tab = createTab();
  tab.url = url;
  if (activeId === id) { address.value = url; setPage(true); errorPanel.classList.add("hidden"); }
  tab.view.src = url;
  renderTabs();
}
function openPanel(name: string) {
  activePanel = name;
  const titles: Record<string, string> = { bookmarks: "Закладки", history: "История", downloads: "Загрузки", settings: "Настройки" };
  $("panel-title").textContent = titles[name] || "Библиотека";
  panelContent.replaceChildren();
  panel.classList.remove("hidden");
  const addRow = (title: string, subtitle: string, action?: () => void) => {
    const row = document.createElement("button");
    row.className = "library-row";
    const strong = document.createElement("b"); strong.textContent = title;
    const small = document.createElement("span"); small.textContent = subtitle;
    row.append(strong, small);
    if (action) row.addEventListener("click", action);
    panelContent.append(row);
  };
  if (name === "bookmarks" || name === "history") {
    const key = name === "bookmarks" ? "rootfox-bookmarks" : "rootfox-history";
    const entries = read(key);
    if (!entries.length) addRow("Пока пусто", name === "bookmarks" ? "Добавляй сайты кнопкой ☆ рядом с адресом." : "Открытые страницы появятся здесь.");
    for (const entry of entries) addRow(entry.title || entry.url, entry.url, () => { panel.classList.add("hidden"); navigate(entry.url); });
    if (name === "history" && entries.length) {
      const clear = document.createElement("button"); clear.className = "clear-btn"; clear.textContent = "ОЧИСТИТЬ ИСТОРИЮ";
      clear.addEventListener("click", () => { write(key, []); openPanel(name); }); panelContent.append(clear);
    }
  } else if (name === "downloads") {
    addRow("Загрузки Chromium", "Загрузки сайтов управляются встроенным диалогом Windows.");
    addRow("Папка загрузок", "Открой папку «Загрузки» в Проводнике Windows.");
  } else {
    const heading = document.createElement("p"); heading.className = "settings-note"; heading.textContent = "Настройки RootFox";
    panelContent.append(heading);
    const setting = (label: string, key: string, initial: boolean) => {
      const row = document.createElement("label"); row.className = "setting-row";
      const text = document.createElement("span"); text.textContent = label;
      const input = document.createElement("input"); input.type = "checkbox"; input.checked = localStorage.getItem(key) === null ? initial : localStorage.getItem(key) === "true";
      input.addEventListener("change", () => localStorage.setItem(key, String(input.checked)));
      row.append(text, input); panelContent.append(row);
    };
    setting("Показывать быстрый доступ", "rootfox-show-dial", true);
    setting("Предупреждать перед очисткой истории", "rootfox-confirm-clear", true);
    const searchLabel = document.createElement("label"); searchLabel.className = "setting-row";
    const searchText = document.createElement("span"); searchText.textContent = "Поисковая система";
    const select = document.createElement("select"); select.innerHTML = '<option value="yandex">Яндекс</option><option value="google">Google</option><option value="bing">Bing</option>';
    select.value = localStorage.getItem("rootfox-search-engine") || "yandex";
    select.addEventListener("change", () => localStorage.setItem("rootfox-search-engine", select.value));
    searchLabel.append(searchText, select); panelContent.append(searchLabel);
  }
}
$("navform").addEventListener("submit", event => { event.preventDefault(); navigate(address.value); });
$("searchform").addEventListener("submit", event => { event.preventDefault(); navigate(($("search") as HTMLInputElement).value); });
$("search").addEventListener("keydown", event => { if (event.key === "Enter") navigate(($("search") as HTMLInputElement).value); });
$("newtab").addEventListener("click", () => { createTab(); setPage(false); });
$("back").addEventListener("click", () => { const view = active()?.view; if (view?.canGoBack()) view.goBack(); });
$("forward").addEventListener("click", () => { const view = active()?.view; if (view?.canGoForward()) view.goForward(); });
$("reload").addEventListener("click", () => { const view = active()?.view; if (view?.getURL() && view.getURL() !== "about:blank") view.reload(); });
$("home").addEventListener("click", () => { setPage(false); address.value = ""; });
$("retry").addEventListener("click", () => active()?.view.reload());
$("bookmark").addEventListener("click", () => {
  const tab = active(); if (!tab?.url || !/^https?:/i.test(tab.url)) return;
  const entries = read("rootfox-bookmarks");
  if (!entries.some(entry => entry.url === tab.url)) { entries.unshift({ title: tab.title, url: tab.url, time: Date.now() }); write("rootfox-bookmarks", entries); }
  $("bookmark").textContent = "★";
});
$("menu").addEventListener("click", () => openPanel("settings"));
$("close-panel").addEventListener("click", () => panel.classList.add("hidden"));
document.querySelectorAll<HTMLButtonElement>(".railbtn").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".railbtn").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  const name = button.dataset.panel || "home";
  if (name === "home") { panel.classList.add("hidden"); setPage(false); }
  else openPanel(name);
}));
document.querySelectorAll<HTMLButtonElement>("[data-url]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.url || "")));
createTab();
if (localStorage.getItem("rootfox-show-dial") === "false") $("speed-dial").classList.add("hidden");
