// Formulaire contact / waitlist : honeypot + délai minimum + rate limiting + validation serveur
// + enregistrement Supabase (clé service, serveur uniquement) + e-mails transactionnels (Resend, optionnel).
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { ip, limit } from "@/lib/rate";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function mail(to: string, subject: string, html: string) {
  const k = process.env.RESEND_API_KEY;
  if (!k || !to) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${k}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM || "Log Horizon <onboarding@resend.dev>", to, subject, html }),
  }).catch(() => {});
}

export async function POST(req: Request) {
  const l = limit("contact:" + ip(req), 3, 10 * 60_000);
  if (!l.ok) return NextResponse.json({ error: `Trop de demandes. Réessaie dans ${Math.ceil(l.retry / 60)} min.` }, { status: 429 });

  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  // Bots : champ piège rempli ou formulaire envoyé en < 2,5 s → on répond « ok » sans rien faire
  if (b.website || Number(b.elapsed) < 2500) return NextResponse.json({ ok: true });

  const kind = b.kind === "contact" ? "contact" : "waitlist";
  const name = String(b.name || "").trim().slice(0, 100);
  const email = String(b.email || "").trim().slice(0, 200);
  const message = String(b.message || "").trim().slice(0, 4000);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (kind === "contact" && message.length < 10))
    return NextResponse.json({ error: "Champs invalides." }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Le service est momentanément indisponible." }, { status: 503 });
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await sb.from("messages").insert({ kind, name, email, message });
  if (error) return NextResponse.json({ error: "Enregistrement impossible, réessaie." }, { status: 500 });

  await mail(email, "Log Horizon — bien reçu ✔",
    `<p>Salut ${esc(name)},</p><p>${kind === "waitlist" ? "Tu fais maintenant partie de la waitlist Log Horizon." : "Ton message est bien arrivé, je te réponds vite."}</p><p>— Log Horizon</p>`);
  await mail(process.env.NOTIFY_EMAIL || "", `Nouveau ${kind} — ${name}`, `<p><b>${esc(name)}</b> (${esc(email)})</p><p>${esc(message) || "—"}</p>`);
  return NextResponse.json({ ok: true });
}
