"use client";
// Espace admin : connexion Supabase Auth + 9 onglets. Tout est protégé côté base par la RLS (is_admin()).
import { ReactNode, useCallback, useEffect, useState } from "react";
import { sb } from "@/lib/supabase";
import { Content, DEFAULTS, Review, mergeContent } from "@/lib/types";
import { THEMES, resolveTheme, themeVars } from "@/lib/themes";
import { CONSENT_KEY } from "@/lib/analytics";
import { Logo, Wordmark } from "./ui";

type Say = (m: string) => void;
const get = (o: any, p: string) => p.split(".").reduce((a, k) => a?.[k], o) ?? "";
const setIn = (o: any, p: string, v: any) => { const n = structuredClone(o); const ks = p.split("."); let t = n; ks.slice(0, -1).forEach((k) => (t = t[k] ??= {})); t[ks[ks.length - 1]] = v; return n; };

/* ── Upload d'image : redimensionnée (≤ 1400 px), PNG transparent conservé, stockée dans Supabase Storage ── */
async function upload(file: File, folder: string) {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
  const s = Math.min(1, 1400 / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  const png = file.type === "image/png" || file.type === "image/svg+xml";
  const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), png ? "image/png" : "image/webp", 0.8));
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${png ? "png" : "webp"}`;
  const { error } = await sb!.storage.from("site-media").upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw error;
  return sb!.storage.from("site-media").getPublicUrl(path).data.publicUrl;
}

function ImageField({ l, value, onChange, folder, say }: { l: string; value: string; onChange: (v: string) => void; folder: string; say: Say }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="label">{l}</div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-neutral-900">{value && <img src={value} alt="" className="h-full w-full object-cover" />}</div>
        <label className="btn btn-ghost btn-sm cursor-pointer">{busy ? "Envoi…" : value ? "Changer" : "Importer"}
          <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return; setBusy(true);
            try { onChange(await upload(f, folder)); say("Image importée — pense à enregistrer."); } catch (x: any) { say("Erreur d'upload : " + (x.message || x)); }
            setBusy(false); e.target.value = "";
          }} />
        </label>
        {value && <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange("")}>Retirer</button>}
        <input className="input min-w-[180px] flex-1" placeholder="…ou colle l'URL d'une image" value={value || ""} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}

const Save = ({ onClick, children = "Enregistrer" }: { onClick: () => void; children?: ReactNode }) => <button type="button" onClick={onClick} className="btn btn-primary btn-sm">{children}</button>;

/* ── Éditeur de liste générique (projets, tendances, avis) ── */
type F = { k: string; l: string; t?: "text" | "area" | "select" | "image" | "number" | "bool" | "lines"; o?: string[] };
function ListEditor({ table, fields, blank, title, label, say, extra }: { table: string; fields: F[]; blank: () => any; title: string; label: (r: any) => string; say: Say; extra?: (reload: () => void) => ReactNode }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await sb!.from(table).select("*").order("position");
    if (error) setErr(error.message); else { setErr(""); setRows(data || []); }
  }, [table]);
  useEffect(() => { load(); }, [load]);
  const set = (i: number, k: string, v: any) => setRows((r) => r!.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const save = async (i: number) => { const { error } = await sb!.from(table).upsert({ ...rows![i], position: i }); say(error ? error.message : "Enregistré ✓"); };
  const del = async (i: number) => { if (!confirm("Supprimer définitivement ?")) return; const { error } = await sb!.from(table).delete().eq("id", rows![i].id); say(error ? error.message : "Supprimé"); load(); };
  const move = async (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= rows!.length) return;
    const n = [...rows!]; [n[i], n[j]] = [n[j], n[i]]; setRows(n);
    await sb!.from(table).upsert(n.map((r, p) => ({ ...r, position: p })));
  };
  if (err) return <div role="alert" className="rounded-2xl bg-red-500/10 p-4 text-red-300">{err} <button className="underline" onClick={load}>Réessayer</button></div>;
  if (!rows) return <div className="skeleton h-40 rounded-2xl" />;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold text-white">{title} <span className="text-sm font-normal text-neutral-500">({rows.length})</span></h2>
        <button className="btn btn-primary btn-sm" onClick={() => setRows([...rows, { ...blank(), position: rows.length }])}>+ Ajouter</button></div>
      {extra?.(load)}
      {rows.map((r, i) => (
        <div key={r.id} className="card space-y-4 rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><b className="text-white">{label(r) || "(sans titre)"}</b>
            <div className="flex gap-2"><button className="btn btn-ghost btn-sm" aria-label="Monter" onClick={() => move(i, -1)}>↑</button><button className="btn btn-ghost btn-sm" aria-label="Descendre" onClick={() => move(i, 1)}>↓</button>
              <Save onClick={() => save(i)} /><button className="btn btn-ghost btn-sm" onClick={() => del(i)}>🗑</button></div></div>
          <div className="grid gap-4 md:grid-cols-2">
            {fields.map((f) => f.t === "image"
              ? <div key={f.k} className="md:col-span-2"><ImageField l={f.l} value={r[f.k]} onChange={(v) => set(i, f.k, v)} folder={table} say={say} /></div>
              : <div key={f.k} className={f.t === "area" || f.t === "lines" ? "md:col-span-2" : ""}>
                  <label className="label">{f.l}</label>
                  {f.t === "area" ? <textarea rows={3} className="input" value={r[f.k] || ""} onChange={(e) => set(i, f.k, e.target.value)} />
                    : f.t === "lines" ? <textarea rows={4} className="input" placeholder="Une ligne par élément" value={(r[f.k] || []).join("\n")} onChange={(e) => set(i, f.k, e.target.value.split("\n").filter(Boolean))} />
                    : f.t === "select" ? <select className="input" value={r[f.k]} onChange={(e) => set(i, f.k, e.target.value)}>{f.o!.map((o) => <option key={o}>{o}</option>)}</select>
                    : f.t === "bool" ? <label className="flex min-h-[46px] items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={!!r[f.k]} onChange={(e) => set(i, f.k, e.target.checked)} /> Oui</label>
                    : <input type={f.t === "number" ? "number" : "text"} className="input" value={r[f.k] ?? ""} onChange={(e) => set(i, f.k, f.t === "number" ? Number(e.target.value) : e.target.value)} />}
                </div>)}
          </div>
        </div>
      ))}
    </div>
  );
}

const PROJECT_F: F[] = [
  { k: "name", l: "Nom" }, { k: "status", l: "Statut", t: "select", o: ["En cours", "Standby", "En réflexion", "Lancement"] },
  { k: "tag", l: "Étiquette" }, { k: "icon", l: "Emoji (si pas d'image)" },
  { k: "description", l: "Description publique", t: "area" }, { k: "details", l: "Détails (offres, prix…)", t: "lines" },
  { k: "logo_url", l: "Logo du sous-projet", t: "image" }, { k: "image_url", l: "Image de couverture", t: "image" },
  { k: "site_url", l: "Site internet lié (https://…)" }, { k: "button_label", l: "Texte du bouton" },
];
const TREND_F: F[] = [
  { k: "kicker", l: "Sur-titre" }, { k: "title", l: "Titre" }, { k: "body", l: "Texte", t: "area" }, { k: "image_url", l: "Image", t: "image" },
  { k: "cta_label", l: "Texte du bouton" }, { k: "cta_url", l: "Lien du bouton (#contact, https://…)" }, { k: "published", l: "Publié", t: "bool" },
];
const REVIEW_F: F[] = [
  { k: "author", l: "Auteur" }, { k: "role", l: "Rôle / contexte" }, { k: "text", l: "Avis", t: "area" }, { k: "rating", l: "Note (1-5)", t: "number" },
  { k: "source_url", l: "URL source (Google, Trustpilot, site du projet…)" }, { k: "avatar_url", l: "Photo", t: "image" }, { k: "published", l: "Publié", t: "bool" },
];

/* ── Import en masse d'avis (JSON ou lignes « Auteur | Rôle | Avis | Note | URL ») ── */
function ReviewImport({ reload, say }: { reload: () => void; say: Say }) {
  const [txt, setTxt] = useState(""); const [open, setOpen] = useState(false);
  const run = async () => {
    let items: any[] = [];
    try { items = JSON.parse(txt); if (!Array.isArray(items)) items = [items]; }
    catch { items = txt.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [author, role, text, rating, source_url] = l.split("|").map((x) => x.trim()); return { author, role, text, rating: Number(rating) || 5, source_url }; }); }
    const rows = items.filter((x) => x.author && x.text).map((x, i) => ({ id: crypto.randomUUID(), position: 999 + i, author: x.author, role: x.role || "", text: x.text, rating: Math.min(5, Math.max(1, Number(x.rating) || 5)), source_url: x.source_url || x.url || "", avatar_url: "", published: true }));
    if (!rows.length) return say("Aucun avis valide trouvé.");
    const { error } = await sb!.from("reviews").insert(rows); say(error ? error.message : `${rows.length} avis importés ✓`); setTxt(""); reload();
  };
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <button className="btn btn-ghost btn-sm" onClick={() => setOpen(!open)}>{open ? "Fermer" : "⇪ Importer / copier des avis en masse"}</button>
      {open && <div className="mt-4 space-y-3">
        <p className="text-xs text-neutral-400">Colle un tableau JSON <code>[{"{"}"author","role","text","rating","source_url"{"}"}]</code> ou une ligne par avis : <code>Auteur | Rôle | Avis | 5 | https://source</code>. N'importe ici que des avis <b>réels</b> et vérifiables (les faux avis sont interdits).</p>
        <textarea rows={6} className="input" value={txt} onChange={(e) => setTxt(e.target.value)} /><Save onClick={run}>Importer</Save></div>}
    </div>
  );
}

/* ── Onglets ── */
const TEXT: [string, string, "text" | "area"][] = [
  ["slogan", "Slogan (hero)", "text"], ["tagline", "Phrase d'accroche", "area"], ["vision", "Texte de la section Vision", "area"], ["manifesto", "Phrase du Manifeste", "area"], ["cookiePolicy", "Politique des cookies", "area"],
  ["social.instagram", "Instagram (URL)", "text"], ["social.tiktok", "TikTok (URL)", "text"], ["social.youtube", "YouTube (URL)", "text"], ["social.linkedin", "LinkedIn (URL)", "text"], ["social.x", "X / Twitter (URL)", "text"],
  ["legal.company", "Légal — nom / raison sociale", "text"], ["legal.form", "Légal — forme juridique", "text"], ["legal.siret", "Légal — SIRET", "text"], ["legal.address", "Légal — adresse", "text"],
  ["legal.email", "Légal — e-mail de contact", "text"], ["legal.director", "Légal — directeur de la publication", "text"], ["legal.host", "Légal — hébergeur", "area"],
];
const SLOTS: [string, string][] = [["hero", "Fond du hero"], ["vision", "Section Vision"], ["strategy", "Section Stratégie"], ["manifesto", "Fond du Manifeste"], ["contact", "Section Contact"], ["reviews", "Section Avis"]];

function ContentTab({ c, setC, save, say }: { c: Content; setC: (c: Content) => void; save: () => void; say: Say }) {
  const faq = c.faq.map((f) => `${f.q} || ${f.a}`).join("\n");
  return (
    <div className="max-w-3xl space-y-5">
      <ImageField l="Logo Log Horizon (nav, footer, admin)" value={c.logo} onChange={(v) => setC({ ...c, logo: v })} folder="brand" say={say} />
      <ImageField l="Icône de l'onglet du navigateur (favicon)" value={c.favicon} onChange={(v) => setC({ ...c, favicon: v })} folder="brand" say={say} />
      {TEXT.map(([k, l, t]) => (<div key={k}><label className="label">{l}</label>{t === "area" ? <textarea rows={4} className="input" value={get(c, k)} onChange={(e) => setC(setIn(c, k, e.target.value))} /> : <input className="input" value={get(c, k)} onChange={(e) => setC(setIn(c, k, e.target.value))} />}</div>))}
      <div><label className="label">FAQ — une ligne par question : Question || Réponse</label><textarea rows={8} className="input" value={faq} onChange={(e) => setC({ ...c, faq: e.target.value.split("\n").filter((l) => l.includes("||")).map((l) => { const [q, ...a] = l.split("||"); return { q: q.trim(), a: a.join("||").trim() }; }) })} /></div>
      <Save onClick={save} />
    </div>
  );
}

function GalleryTab({ c, setC, save, say }: { c: Content; setC: (c: Content) => void; save: () => void; say: Say }) {
  return (
    <div className="max-w-3xl space-y-5"><p className="text-sm text-neutral-400">Images de mise en page : chaque emplacement correspond à une section du site.</p>
      {SLOTS.map(([k, l]) => (<div key={k} className="space-y-2"><ImageField l={l} value={c.images[k]?.url || ""} onChange={(v) => setC(setIn(c, `images.${k}.url`, v))} folder="layout" say={say} />
        <input className="input" placeholder="Texte alternatif (accessibilité / SEO)" value={c.images[k]?.alt || ""} onChange={(e) => setC(setIn(c, `images.${k}.alt`, e.target.value))} /></div>))}
      <Save onClick={save} /></div>
  );
}

function ThemeTab({ c, setC, save }: { c: Content; setC: (c: Content) => void; save: () => void }) {
  const apply = (id: string, custom = c.customTheme) => { const t = resolveTheme(id, custom); const v = themeVars(t); Object.entries(v).forEach(([k, x]) => document.documentElement.style.setProperty(k, x)); setC({ ...c, theme: id, customTheme: custom }); };
  const cur = c.theme;
  return (
    <div className="space-y-6"><p className="text-sm text-neutral-400">Aperçu instantané sur toute l'interface. N'oublie pas d'enregistrer.</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {THEMES.map((t) => (
          <button key={t.id} type="button" onClick={() => apply(t.id)} aria-pressed={cur === t.id} className={`rounded-2xl border p-4 text-left transition ${cur === t.id ? "border-white/60 bg-white/10" : "border-white/10 bg-white/[0.02] hover:border-white/30"}`}>
            <div className="flex items-center gap-3"><span className="flex -space-x-1.5">{[t.bg, t.surface, t.a, t.b, t.accent].map((x, i) => <span key={i} className="h-5 w-5 rounded-full border border-white/20" style={{ background: x }} />)}</span><b className="text-sm text-white">{t.name}</b>{cur === t.id && <span className="ml-auto text-xs font-bold text-emerald-400">ACTIF</span>}</div>
            <div className="mt-3 h-2 rounded-full" style={{ background: `linear-gradient(90deg,${t.a},${t.b})` }} /><p className="mt-3 text-xs text-neutral-400">{t.desc}</p>
          </button>))}
      </div>
      <div className="card rounded-3xl p-5"><h3 className="font-bold text-white">Thème personnalisé</h3>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-5">
          {(["bg", "surface", "a", "b", "accent"] as const).map((k) => (<label key={k}><span className="label">{{ bg: "Fond", surface: "Surface", a: "Primaire A", b: "Primaire B", accent: "Accent" }[k]}</span>
            <input type="color" className="h-11 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent" value={c.customTheme[k]} onChange={(e) => apply("custom", { ...c.customTheme, [k]: e.target.value })} /></label>))}
        </div>
        <button className="btn btn-ghost btn-sm mt-4" onClick={() => apply("custom")}>Utiliser le thème personnalisé</button></div>
      <Save onClick={save} />
    </div>
  );
}

function MessagesTab({ say }: { say: Say }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const load = useCallback(async () => { const { data, error } = await sb!.from("messages").select("*").order("created_at", { ascending: false }).limit(200); if (error) say(error.message); setRows(data || []); }, [say]);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <div className="skeleton h-40 rounded-2xl" />;
  return (
    <div className="space-y-3"><h2 className="text-xl font-bold text-white">Messages & waitlist ({rows.length})</h2>
      {!rows.length && <p className="text-neutral-400">Rien pour le moment.</p>}
      {rows.map((m) => (<div key={m.id} className="card flex flex-wrap items-start justify-between gap-3 rounded-2xl p-4">
        <div><span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold text-accent">{m.kind}</span> <b className="text-white">{m.name}</b> · <a className="text-accent underline" href={`mailto:${m.email}`}>{m.email}</a>
          <p className="mt-2 whitespace-pre-wrap text-sm text-neutral-300">{m.message}</p><p className="mt-1 text-xs text-neutral-500">{new Date(m.created_at).toLocaleString("fr-FR")}</p></div>
        <button className="btn btn-ghost btn-sm" onClick={async () => { await sb!.from("messages").delete().eq("id", m.id); load(); }}>🗑</button></div>))}
    </div>
  );
}

function CookiesTab({ say }: { say: Say }) {
  const [n, setN] = useState<{ all: number; essential: number } | null>(null);
  useEffect(() => { sb!.from("consents").select("choice").then(({ data }) => setN({ all: (data || []).filter((x) => x.choice === "all").length, essential: (data || []).filter((x) => x.choice === "essential").length })); }, []);
  return (
    <div className="max-w-xl space-y-4"><h2 className="text-xl font-bold text-white">Consentements cookies</h2>
      <div className="grid grid-cols-2 gap-4">{[["Tout accepté", n?.all], ["Essentiels uniquement", n?.essential]].map(([l, v]) => <div key={l as string} className="card rounded-2xl p-5"><div className="font-display text-3xl font-black text-white">{v ?? "…"}</div><div className="label mt-1">{l}</div></div>)}</div>
      <p className="text-sm text-neutral-400">Le texte de la politique se modifie dans l'onglet Contenu.</p>
      <button className="btn btn-ghost btn-sm" onClick={() => { try { localStorage.removeItem(CONSENT_KEY); } catch {} say("Consentement réinitialisé sur ce navigateur — la bannière réapparaîtra."); }}>Réinitialiser mon consentement (test)</button></div>
  );
}

type DashboardMonth = { key: string; label: string; contact: number; waitlist: number; accepted: number; essential: number };
type DashboardSeriesKey = "contact" | "waitlist" | "accepted" | "essential";

function MonthlyBars({ title, months, series }: { title: string; months: DashboardMonth[]; series: { key: DashboardSeriesKey; label: string; color: string }[] }) {
  const maximum = Math.max(1, ...months.flatMap((month) => series.map((item) => month[item.key])));
  return (
    <section className="card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-white">{title}</h3><span className="text-xs text-neutral-500">6 derniers mois</span></div>
      <div role="img" aria-label={`${title}, réparti par mois`} className="mt-5 grid grid-cols-6 gap-2">
        {months.map((month) => (
          <div key={month.key} className="min-w-0 text-center">
            <div className="flex h-36 items-end justify-center gap-1" title={`${month.label} : ${series.map((item) => `${item.label} ${month[item.key]}`).join(", ")}`}>
              {series.map((item) => {
                const value = month[item.key];
                return <span key={item.key} className={`w-full max-w-7 rounded-t-sm ${item.color}`} style={{ height: value ? `${Math.max(5, (value / maximum) * 100)}%` : "0%" }} />;
              })}
            </div>
            <p className="mt-2 truncate text-[11px] text-neutral-500">{month.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
        {series.map((item) => <span key={item.key} className="inline-flex items-center gap-2 text-xs text-neutral-400"><span className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />{item.label}</span>)}
      </div>
    </section>
  );
}

type DashboardStats = {
  messages: number; contacts: number; waitlist: number; consents: number; accepted: number; essential: number;
  projects: number; trends: number; reviews: number; months: DashboardMonth[]; chartTruncated: boolean;
};

function DashboardTab() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!sb) { setError("Supabase n'est pas configuré."); return; }
    setBusy(true); setError("");
    try {
      const now = new Date();
      const months: DashboardMonth[] = Array.from({ length: 6 }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
        return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`, label: new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(date).replace(".", ""), contact: 0, waitlist: 0, accepted: 0, essential: 0 };
      });
      const since = new Date(now.getFullYear(), now.getMonth() - 5, 1).toISOString();
      const [messageTotal, contacts, waitlist, consentTotal, accepted, essential, projects, trends, reviews, messageHistory, consentHistory] = await Promise.all([
        sb.from("messages").select("id", { count: "exact", head: true }),
        sb.from("messages").select("id", { count: "exact", head: true }).eq("kind", "contact"),
        sb.from("messages").select("id", { count: "exact", head: true }).eq("kind", "waitlist"),
        sb.from("consents").select("id", { count: "exact", head: true }),
        sb.from("consents").select("id", { count: "exact", head: true }).eq("choice", "all"),
        sb.from("consents").select("id", { count: "exact", head: true }).eq("choice", "essential"),
        sb.from("projects").select("id", { count: "exact", head: true }),
        sb.from("trends").select("id", { count: "exact", head: true }).eq("published", true),
        sb.from("reviews").select("id", { count: "exact", head: true }).eq("published", true),
        sb.from("messages").select("kind,created_at", { count: "exact" }).gte("created_at", since).order("created_at", { ascending: false }).limit(10000),
        sb.from("consents").select("choice,created_at", { count: "exact" }).gte("created_at", since).order("created_at", { ascending: false }).limit(10000),
      ]);
      const failed = [messageTotal, contacts, waitlist, consentTotal, accepted, essential, projects, trends, reviews, messageHistory, consentHistory].find((result) => result.error);
      if (failed?.error) throw new Error(failed.error.message);
      const byMonth = new Map(months.map((month) => [month.key, month]));
      messageHistory.data?.forEach((row) => {
        const month = byMonth.get(row.created_at.slice(0, 7));
        if (month && row.kind === "contact") month.contact++;
        else if (month && row.kind === "waitlist") month.waitlist++;
      });
      consentHistory.data?.forEach((row) => {
        const month = byMonth.get(row.created_at.slice(0, 7));
        if (month && row.choice === "all") month.accepted++;
        else if (month && row.choice === "essential") month.essential++;
      });
      setStats({
        messages: messageTotal.count || 0, contacts: contacts.count || 0, waitlist: waitlist.count || 0,
        consents: consentTotal.count || 0, accepted: accepted.count || 0, essential: essential.count || 0,
        projects: projects.count || 0, trends: trends.count || 0, reviews: reviews.count || 0, months,
        chartTruncated: (messageHistory.count || 0) > (messageHistory.data?.length || 0) || (consentHistory.count || 0) > (consentHistory.data?.length || 0),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chargement des statistiques impossible.");
    } finally { setBusy(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (!stats && !error) return <div className="skeleton h-64 rounded-2xl" />;
  if (error && !stats) return <div role="alert" className="rounded-2xl bg-red-500/10 p-4 text-red-300">{error} <button className="ml-2 underline" onClick={load}>Réessayer</button></div>;
  const acceptance = stats!.consents ? Math.round((stats!.accepted / stats!.consents) * 100) : 0;
  const cards = [
    { label: "Messages reçus", value: stats!.messages, detail: `${stats!.contacts} contacts · ${stats!.waitlist} waitlist` },
    { label: "Contacts", value: stats!.contacts, detail: "Demandes enregistrées" },
    { label: "Waitlist", value: stats!.waitlist, detail: "Inscriptions enregistrées" },
    { label: "Tout accepter", value: `${acceptance}%`, detail: `${stats!.accepted} choix sur ${stats!.consents}` },
  ];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-bold text-white">Vue d’ensemble</h2><p className="mt-1 text-sm text-neutral-400">Données enregistrées dans Supabase, actualisées à la demande.</p></div>
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={load}>{busy ? "Actualisation…" : "Actualiser"}</button></div>
      {error && <p role="alert" className="text-sm text-red-300">Actualisation impossible : {error}</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <div key={card.label} className="card rounded-2xl p-5"><p className="label">{card.label}</p><p className="font-display text-3xl font-bold text-white">{card.value}</p><p className="mt-2 text-xs text-neutral-500">{card.detail}</p></div>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyBars title="Demandes reçues" months={stats!.months} series={[{ key: "contact", label: "Contact", color: "bg-a" }, { key: "waitlist", label: "Waitlist", color: "bg-b" }]} />
        <MonthlyBars title="Choix des cookies" months={stats!.months} series={[{ key: "accepted", label: "Tout accepter", color: "bg-accent" }, { key: "essential", label: "Essentiels uniquement", color: "bg-neutral-500" }]} />
      </div>
      <section className="card rounded-2xl p-5">
        <h3 className="font-bold text-white">Contenu publié</h3>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[{ label: "Projets", value: stats!.projects }, { label: "Tendances", value: stats!.trends }, { label: "Avis", value: stats!.reviews }].map((item) => <div key={item.label} className="rounded-xl bg-black/20 p-4"><p className="font-display text-2xl font-bold text-white">{item.value}</p><p className="mt-1 text-xs text-neutral-500">{item.label}</p></div>)}
        </div>
      </section>
      <p className="text-xs text-neutral-500">Les graphiques couvrent les six derniers mois. Les visites de page ne sont pas enregistrées dans cette base; les compteurs portent sur les formulaires et consentements enregistrés.</p>
      {stats!.chartTruncated && <p className="text-xs text-amber-300">Le graphique est limité aux 10 000 enregistrements les plus récents par catégorie.</p>}
    </div>
  );
}

function SecurityTab({ say }: { say: Say }) {
  const [cur, setCur] = useState(""), [n, setN] = useState(""), [cf, setCf] = useState("");
  const change = async () => {
    if (n.length < 8) return say("8 caractères minimum."); if (n !== cf) return say("La confirmation ne correspond pas.");
    const { data } = await sb!.auth.getUser();
    const { error: e1 } = await sb!.auth.signInWithPassword({ email: data.user!.email!, password: cur }); if (e1) return say("Mot de passe actuel incorrect.");
    const { error } = await sb!.auth.updateUser({ password: n }); say(error ? error.message : "Mot de passe modifié ✓"); setCur(""); setN(""); setCf("");
  };
  return (
    <div className="card max-w-md space-y-4 rounded-3xl p-6"><h2 className="text-xl font-bold text-white">Changer le mot de passe</h2>
      {[["Mot de passe actuel", cur, setCur], ["Nouveau (8 caractères min.)", n, setN], ["Confirmer", cf, setCf]].map(([l, v, s]: any) => <div key={l}><label className="label">{l}</label><input type="password" autoComplete="new-password" className="input" value={v} onChange={(e) => s(e.target.value)} /></div>)}
      <Save onClick={change}>Enregistrer le mot de passe</Save></div>
  );
}

/* ── Application ── */
function Shell({ children, toast }: { children: ReactNode; toast: string }) {
  return <div className="min-h-screen">{children}{toast && <div role="status" className="fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-2xl border border-white/20 bg-surface px-5 py-3 text-sm font-semibold text-white shadow-2xl">{toast}</div>}</div>;
}

const TABS = ["Dashboard", "Projets", "Tendances", "Avis", "Contenu", "Galerie", "Thème", "Messages", "Cookies", "Sécurité"];

export default function AdminApp() {
  const [state, setState] = useState<"loading" | "out" | "denied" | "in" | "nosb">("loading");
  const [tab, setTab] = useState("Dashboard");
  const [toast, setToast] = useState("");
  const [c, setC] = useState<Content>(DEFAULTS.content);
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const say: Say = useCallback((m) => { setToast(m); setTimeout(() => setToast(""), 3500); }, []);

  const check = useCallback(async () => {
    if (!sb) return setState("nosb");
    const { data } = await sb.auth.getSession();
    if (!data.session) return setState("out");
    const { data: a } = await sb.from("admins").select("email").limit(1);
    if (!a?.length) return setState("denied");
    const { data: s } = await sb.from("site_content").select("data").eq("id", 1).maybeSingle();
    setC(mergeContent(s?.data)); setState("in");
  }, []);
  useEffect(() => { check(); }, [check]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) say(j.error || "Connexion impossible."); else { await sb!.auth.setSession({ access_token: j.access_token, refresh_token: j.refresh_token }); await check(); }
    setBusy(false);
  };
  const saveContent = async () => { const { error } = await sb!.from("site_content").upsert({ id: 1, data: c, updated_at: new Date().toISOString() }); say(error ? error.message : "Enregistré ✓ — visible sur le site."); };


  if (state === "loading") return <Shell toast={toast}><div className="mx-auto max-w-md p-10"><div className="skeleton h-40 rounded-3xl" /></div></Shell>;
  if (state === "nosb") return <Shell toast={toast}><div className="mx-auto max-w-lg p-10 text-center"><h1 className="text-2xl font-bold text-white">Supabase n'est pas configuré</h1><p className="mt-3 text-neutral-400">Renseigne NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY (voir README), puis redéploie.</p></div></Shell>;

  if (state === "out" || state === "denied")
    return (
      <Shell toast={toast}><div className="flex min-h-screen items-center justify-center px-6"><form onSubmit={login} className="glass w-full max-w-sm space-y-4 rounded-3xl bg-surface/80 p-8">
        <div className="flex items-center gap-3"><Logo size={44} /><div><b className="text-white">Espace Admin</b><p className="text-xs text-neutral-500">Accès restreint</p></div></div>
        {state === "denied" && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">Ce compte n'est pas administrateur (table « admins »).</p>}
        <div><label className="label" htmlFor="a-mail">E-mail</label><input id="a-mail" type="email" autoComplete="username" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div><label className="label" htmlFor="a-pw">Mot de passe</label><input id="a-pw" type="password" autoComplete="current-password" required className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <button disabled={busy} className="btn btn-primary w-full">{busy ? <><span className="spin" /> Connexion…</> : "Se connecter"}</button>
        <a href="/" className="block text-center text-sm text-neutral-500 hover:text-white">← Retour au site</a></form></div></Shell>
    );

  return (
    <Shell toast={toast}>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-bg/90 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6"><div className="flex items-center gap-2.5"><Logo src={c.logo} /><Wordmark /><span className="hidden text-sm text-neutral-500 sm:inline">/ Admin</span></div>
          <div className="flex gap-2"><a href="/" target="_blank" className="btn btn-ghost btn-sm">Voir le site ↗</a><button className="btn btn-ghost btn-sm" onClick={async () => { await sb!.auth.signOut(); setState("out"); }}>Déconnexion</button></div></div>
        <div role="tablist" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-6">
          {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-[44px] whitespace-nowrap border-b-2 px-4 text-sm font-semibold transition ${tab === t ? "border-accent text-accent" : "border-transparent text-neutral-400 hover:text-white"}`}>{t}</button>)}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        {tab === "Dashboard" && <DashboardTab />}
        {tab === "Projets" && <ListEditor table="projects" title="Projets" fields={PROJECT_F} label={(r) => r.name} say={say} blank={() => ({ id: "projet-" + Date.now(), name: "Nouveau projet", status: "En réflexion", tag: "", icon: "🚀", description: "", details: [], image_url: "", logo_url: "", site_url: "", button_label: "Visiter le site" })} />}
        {tab === "Tendances" && <ListEditor table="trends" title="Sections tendance" fields={TREND_F} label={(r) => r.title} say={say} blank={() => ({ id: crypto.randomUUID(), kicker: "Nouveau territoire", title: "Nouvelle tendance", body: "", image_url: "", cta_label: "En parler", cta_url: "#contact", published: true })} />}
        {tab === "Avis" && <ListEditor table="reviews" title="Avis" fields={REVIEW_F} label={(r: Review) => `${r.author} — ${"★".repeat(r.rating || 0)}`} say={say} blank={() => ({ id: crypto.randomUUID(), author: "", role: "", text: "", rating: 5, source_url: "", avatar_url: "", published: true })} extra={(reload) => <ReviewImport reload={reload} say={say} />} />}
        {tab === "Contenu" && <ContentTab c={c} setC={setC} save={saveContent} say={say} />}
        {tab === "Galerie" && <GalleryTab c={c} setC={setC} save={saveContent} say={say} />}
        {tab === "Thème" && <ThemeTab c={c} setC={setC} save={saveContent} />}
        {tab === "Messages" && <MessagesTab say={say} />}
        {tab === "Cookies" && <CookiesTab say={say} />}
        {tab === "Sécurité" && <SecurityTab say={say} />}
      </main>
    </Shell>
  );
}
