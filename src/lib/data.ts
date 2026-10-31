// Lecture serveur des données du site (Supabase) avec repli sur les valeurs par défaut.
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { DEFAULTS, SiteData, mergeContent } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const getSiteData = cache(async (): Promise<SiteData> => {
  const fallback = { content: DEFAULTS.content, projects: DEFAULTS.projects, trends: DEFAULTS.trends, reviews: [], live: false };
  if (!url || !key) return { ...fallback, error: false };
  try {
    const sb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (i, init) => fetch(i, { ...init, cache: "no-store" }) },
    });
    const [c, p, t, r] = await Promise.all([
      sb.from("site_content").select("data").eq("id", 1).maybeSingle(),
      sb.from("projects").select("*").order("position"),
      sb.from("trends").select("*").eq("published", true).order("position"),
      sb.from("reviews").select("*").eq("published", true).order("position"),
    ]);
    if (c.error || p.error || t.error || r.error) throw new Error("supabase");
    return {
      content: mergeContent(c.data?.data),
      projects: (p.data as any) || [],
      trends: (t.data as any) || [],
      reviews: (r.data as any) || [],
      error: false, live: true,
    };
  } catch {
    return { ...fallback, error: true };
  }
});
