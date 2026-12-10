// Prefixes a root-relative path with the Astro base (/Portfolio/ in build and dev).
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  const rel = path.replace(/^\/+/, "");
  return `${base}/${rel}`;
}
