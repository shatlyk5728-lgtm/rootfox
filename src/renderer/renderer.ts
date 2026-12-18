const $ = (id: string) => document.getElementById(id)!;
const address = $("address") as HTMLInputElement;
const homeview = $("homeview");
const browser = $("browser");
const view = $("view") as Electron.WebviewTag;
function navigate(raw: string) {
  const value = raw.trim();
  if (!value) return;
  const url = /^https?:\/\//i.test(value) ? value :
    value.includes(".") && !value.includes(" ") ? "https://" + value :
    "https://www.google.com/search?q=" + encodeURIComponent(value);
  address.value = url;
  homeview.classList.add("hidden");
  browser.classList.remove("hidden");
  view.src = url;
}
$("navform").addEventListener("submit", e => { e.preventDefault(); navigate(address.value); });
$("searchbtn").addEventListener("click", () => navigate(($("search") as HTMLInputElement).value));
$("search").addEventListener("keydown", e => { if (e.key === "Enter") navigate(($("search") as HTMLInputElement).value); });
$("back").addEventListener("click", () => { if (view.canGoBack()) view.goBack(); });
$("forward").addEventListener("click", () => { if (view.canGoForward()) view.goForward(); });
$("reload").addEventListener("click", () => view.reload());
$("home").addEventListener("click", () => { browser.classList.add("hidden"); homeview.classList.remove("hidden"); address.value = ""; });
view.addEventListener("page-title-updated", e => { document.title = "RootFox 2.2.7 — " + e.title; });
