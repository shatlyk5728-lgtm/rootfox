export function resolveNavigation(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (/^(javascript|data|file|vbscript):/i.test(value)) return null;

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
    } catch {
      return null;
    }
  }

  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/i.test(value) || /^localhost(:\d+)?(\/.*)?$/i.test(value)) {
    try {
      return new URL("https://" + value).toString();
    } catch {
      return null;
    }
  }

  return "https://yandex.com/search/?text=" + encodeURIComponent(value);
}
