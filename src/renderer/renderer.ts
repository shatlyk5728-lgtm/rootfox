import { resolveNavigation } from "./navigation";

const $ = (id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error("Missing UI element: " + id);
  return element;
};
const address = $("address") as HTMLInputElement;
const homeview = $("homeview");
const browser = $("browser");
const view = $("view") as Electron.WebviewTag;
const errorPanel = $("load-error");

function navigate(raw: string) {
  const url = resolveNavigation(raw);
  if (!url) {
    address.setCustomValidity("Введите адрес сайта или поисковый запрос.");
    address.reportValidity();
    return;
  }
  address.setCustomValidity("");
  address.value = url;
  errorPanel.classList.add("hidden");
  homeview.classList.add("hidden");
  browser.classList.remove("hidden");
  view.src = url;
}

$("navform").addEventListener("submit", event => {
  event.preventDefault();
  navigate(address.value);
});
$("searchbtn").addEventListener("click", () => navigate(($("search") as HTMLInputElement).value));
$("search").addEventListener("keydown", event => {
  if (event.key === "Enter") navigate(($("search") as HTMLInputElement).value);
});
$("back").addEventListener("click", () => { if (view.canGoBack()) view.goBack(); });
$("forward").addEventListener("click", () => { if (view.canGoForward()) view.goForward(); });
$("reload").addEventListener("click", () => {
  if (view.getURL() && view.getURL() !== "about:blank") view.reload();
});
$("retry").addEventListener("click", () => view.reload());
$("home").addEventListener("click", () => {
  browser.classList.add("hidden");
  errorPanel.classList.add("hidden");
  homeview.classList.remove("hidden");
  address.value = "";
  document.title = "RootFox 4.4.5";
});
view.addEventListener("did-start-loading", () => errorPanel.classList.add("hidden"));
view.addEventListener("did-finish-load", () => errorPanel.classList.add("hidden"));
view.addEventListener("page-title-updated", event => {
  document.title = "RootFox 4.4.5 — " + event.title;
});
view.addEventListener("did-navigate", event => { address.value = event.url; });
view.addEventListener("did-navigate-in-page", event => { address.value = event.url; });
view.addEventListener("did-fail-load", event => {
  if (event.isMainFrame && event.errorCode !== -3) {
    errorPanel.classList.remove("hidden");
    document.title = "RootFox 4.4.5 — Ошибка загрузки";
  }
});
