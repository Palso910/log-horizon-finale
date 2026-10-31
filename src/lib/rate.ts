// Limiteur de débit en mémoire (par instance serverless). Suffisant contre le spam courant ;
// pour un blocage strict multi-instances, remplacer par Upstash Redis (voir README).
const hits = new Map<string, number[]>();

export function limit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return { ok: false, retry: Math.ceil((windowMs - (now - arr[0])) / 1000) }; }
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return { ok: true, retry: 0 };
}

export const ip = (r: Request) => (r.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
