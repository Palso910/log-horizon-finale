// Journal RGPD des choix de cookies (preuve de consentement, sans donnée personnelle directe).
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { ip, limit } from "@/lib/rate";

export async function POST(req: Request) {
  if (!limit("consent:" + ip(req), 20, 10 * 60_000).ok) return NextResponse.json({ ok: false }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const choice = b.choice === "all" ? "all" : "essential";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    await sb.from("consents").insert({ choice, user_agent: (req.headers.get("user-agent") || "").slice(0, 200) });
  }
  return NextResponse.json({ ok: true });
}
