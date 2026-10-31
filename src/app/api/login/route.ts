// Connexion admin : limitation des tentatives (anti brute-force) avant d'appeler Supabase Auth.
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { ip, limit } from "@/lib/rate";

export async function POST(req: Request) {
  const l = limit("login:" + ip(req), 5, 15 * 60_000);
  if (!l.ok) return NextResponse.json({ error: `Trop de tentatives. Réessaie dans ${Math.ceil(l.retry / 60)} min.` }, { status: 429 });
  const { email, password } = await req.json().catch(() => ({}));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: "Supabase n'est pas configuré." }, { status: 503 });
  if (typeof email !== "string" || typeof password !== "string") return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
  await new Promise((r) => setTimeout(r, 400)); // ralentit les essais automatisés
  const { data, error } = await createClient(url, key, { auth: { persistSession: false } }).auth.signInWithPassword({ email, password });
  if (error || !data.session) return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
  return NextResponse.json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
}
