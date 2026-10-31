"use client";
// Toutes les sections de la page d'accueil. Chaque section reçoit les données du site (d).
// Pour en ajouter une : créer le composant ici (ou dans un nouveau fichier) puis l'ajouter à registry.tsx.
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { Project, Review, SiteData, Trend } from "@/lib/types";
import { Badge, Counter, Img, Logo, Reveal, SectionHead, Stars, Tilt, Wordmark } from "./ui";
import { track } from "@/lib/analytics";

const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false, loading: () => <div className="skeleton h-full w-full rounded-3xl" /> });
const ext = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : "https://" + u.trim());

/* ─────────── HERO ─────────── */
export function Hero({ d }: { d: SiteData }) {
  const { content: c, projects } = d;
  const stats: [number | string, string, string][] = [[projects.length, "Projets tremplins", ""], [360, "Secteurs couverts", "°"], ["∞", "Sections futures", ""], [1, "Destination finale", ""]];
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Img src={c.images.hero?.url} alt="" priority className="object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-bg/50 via-bg/80 to-bg" />
      </div>
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-6 pb-16 pt-16 lg:grid-cols-12 lg:pt-24">
        <div className="lg:col-span-7">
          <div className="rise inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-neutral-200">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
            Construction en cours — les projets s'activent
          </div>
          <h1 className="rise mt-6 text-6xl font-black leading-[0.92] tracking-tighter text-white sm:text-7xl md:text-8xl" style={{ animationDelay: ".1s" }}>
            LOG <span className="grad-text">HORIZON</span>
          </h1>
          <p className="rise mt-6 font-display text-xl font-semibold text-accent md:text-2xl" style={{ animationDelay: ".2s" }}>{c.slogan}</p>
          <p className="rise mt-4 max-w-xl text-base leading-relaxed text-neutral-300 md:text-lg" style={{ animationDelay: ".3s" }}>{c.tagline}</p>
          <div className="rise mt-9 flex flex-wrap gap-4" style={{ animationDelay: ".4s" }}>
            <a href="#projets" onClick={() => track("cta_click", { id: "hero_projects" })} className="btn btn-primary">Découvrir les projets <span aria-hidden="true">→</span></a>
            <a href="#vision" onClick={() => track("cta_click", { id: "hero_vision" })} className="btn btn-ghost">Notre vision</a>
          </div>
        </div>
        <div className="h-[280px] lg:col-span-5 lg:h-[440px]"><Hero3D /></div>
      </div>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-6 pb-20 md:grid-cols-4">
        {stats.map(([n, l, s], i) => (
          <Reveal key={l} delay={i * 0.08}>
            <Tilt className="glass h-full rounded-3xl p-6">
              <div className="font-display text-5xl font-black text-white"><Counter to={n} suffix={s} /></div>
              <div className="mt-2 text-xs font-bold uppercase tracking-widest text-neutral-400">{l}</div>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ─────────── VISION ─────────── */
const PILLARS = [["Polyvalence", "Présente dans tous les secteurs, sans exception"], ["Tendances", "De nouvelles sections créées au fil des mouvements de marché"], ["Corps de métier", "Plusieurs expertises mobilisées pour chaque section"]];
export function Vision({ d }: { d: SiteData }) {
  const { content: c } = d;
  return (
    <section id="vision" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHead kicker="La finalité" title={<>Une entreprise, <span className="grad-text">tous les horizons</span></>} />
      <div className="grid gap-8 lg:grid-cols-5">
        <Reveal className="relative min-h-[280px] overflow-hidden rounded-[2rem] border border-white/10 lg:col-span-2">
          <Img src={c.images.vision?.url} alt={c.images.vision?.alt || ""} sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/70 to-transparent" />
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-3">
          <div className="glass h-full rounded-[2rem] p-8 md:p-12">
            <div aria-hidden="true" className="font-display text-7xl leading-none text-accent/30">“</div>
            <p className="-mt-4 text-lg leading-relaxed text-neutral-200 md:text-xl">{c.vision}</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {PILLARS.map(([t, x]) => (
                <div key={t} className="card rounded-2xl p-4"><h3 className="text-sm font-bold text-accent">{t}</h3><p className="mt-1.5 text-sm leading-relaxed text-neutral-400">{x}</p></div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────── PROJETS ─────────── */
function ProjectCard({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);
  const site = p.site_url?.trim();
  return (
    <Tilt className="card flex h-full flex-col overflow-hidden rounded-[1.75rem] shadow-xl shadow-black/30">
      <div className="relative h-56 w-full overflow-hidden">
        {p.image_url
          ? <Img src={p.image_url} alt={`Visuel du projet ${p.name}`} sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition duration-500 hover:scale-105" />
          : <div className="flex h-full items-center justify-center bg-gradient-to-br from-a/20 to-b/20 text-6xl">{p.icon}</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-black/10 to-transparent" />
        <div className="absolute right-4 top-4"><Badge status={p.status} /></div>
      </div>
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5 text-xl">
            {p.logo_url ? <img src={p.logo_url} alt="" className="h-full w-full object-cover" /> : p.icon}
          </span>
          <h3 className="text-xl font-bold text-white">{p.name}</h3>
        </div>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">{p.tag}</p>
        <p className="mt-4 flex-1 text-sm leading-relaxed text-neutral-300">{p.description}</p>
        <div className={`grid transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <div className="overflow-hidden">
            <ul className="mt-4 space-y-2 rounded-xl border border-white/5 bg-white/[0.03] p-4">
              {(p.details || []).map((x) => <li key={x} className="flex gap-2 text-sm text-neutral-200"><span aria-hidden="true" className="text-accent">▸</span>{x}</li>)}
            </ul>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="btn btn-ghost btn-sm">{open ? "Réduire −" : "En savoir plus +"}</button>
          {site && <a href={ext(site)} target="_blank" rel="noopener noreferrer" onClick={() => track("project_visit", { project: p.name })} className="btn btn-primary btn-sm">{p.button_label || "Visiter le site"} <span aria-hidden="true">↗</span></a>}
        </div>
      </div>
    </Tilt>
  );
}
export function Projects({ d }: { d: SiteData }) {
  return (
    <section id="projets" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHead kicker="Le portefeuille" title="Les projets tremplins" sub="Chaque projet tourne en parallèle pour gagner de l'expérience pendant les études, générer du cash-flow et lancer Log Horizon plus facilement demain." />
      <div className="grid gap-8 md:grid-cols-2">
        {d.projects.map((p, i) => <Reveal key={p.id} delay={i * 0.08}><ProjectCard p={p} /></Reveal>)}
      </div>
    </section>
  );
}

/* ─────────── TENDANCES (sections ajoutables depuis l'admin) ─────────── */
function TrendCard({ t, big }: { t: Trend; big: boolean }) {
  return (
    <Tilt className={`relative min-h-[260px] overflow-hidden rounded-[1.75rem] border border-white/10 ${big ? "md:col-span-2" : ""}`}>
      <Img src={t.image_url} alt="" sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/20" />
      <div className="relative flex h-full min-h-[260px] flex-col justify-end p-7">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">{t.kicker}</p>
        <h3 className="mt-2 text-2xl font-bold text-white">{t.title}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-300">{t.body}</p>
        {t.cta_url && <a href={t.cta_url} className="btn btn-ghost btn-sm mt-5 self-start">{t.cta_label || "En savoir plus"} <span aria-hidden="true">→</span></a>}
      </div>
    </Tilt>
  );
}
export function Trends({ d }: { d: SiteData }) {
  return (
    <section id="tendances" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHead kicker="Le cœur de la vision" title={<>Des tendances, <span className="grad-text">de nouveaux territoires</span></>} sub="Log Horizon ouvre une nouvelle section à chaque mouvement de marché. Voici les territoires en exploration." />
      <div className="grid gap-6 md:grid-cols-3">
        {d.trends.map((t, i) => <Reveal key={t.id || t.title} delay={i * 0.08} className={i === 0 && d.trends.length > 2 ? "md:col-span-2" : ""}><TrendCard t={t} big={false} /></Reveal>)}
        <Reveal delay={0.2}>
          <a href="#contact" className="glass flex h-full min-h-[260px] flex-col items-center justify-center rounded-[1.75rem] border-dashed p-7 text-center transition hover:bg-white/10">
            <span aria-hidden="true" className="font-display text-5xl text-accent">+</span>
            <span className="mt-3 font-bold text-white">Une tendance à explorer ?</span>
            <span className="mt-1 text-sm text-neutral-400">Propose-la, on ouvre la section.</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────── MANIFESTE ─────────── */
export function Manifesto({ d }: { d: SiteData }) {
  const { content: c } = d;
  return (
    <section id="manifeste" className="relative overflow-hidden py-32">
      <div className="absolute inset-0 -z-10"><Img src={c.images.manifesto?.url} alt="" className="object-cover opacity-20" /><div className="absolute inset-0 bg-gradient-to-b from-bg via-bg/60 to-bg" /></div>
      <Reveal className="mx-auto max-w-5xl px-6 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">Le manifeste</p>
        <blockquote className="mt-8 bg-gradient-to-b from-white via-neutral-200 to-neutral-500 bg-clip-text font-display text-3xl font-black leading-snug tracking-tight text-transparent md:text-6xl">{c.manifesto}</blockquote>
        <div aria-hidden="true" className="mx-auto mt-10 h-px w-24 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      </Reveal>
    </section>
  );
}

/* ─────────── STRATÉGIE ─────────── */
const STEPS = [
  ["01", "Entraînement terrain", "Sneaker Wash 28 et les autres projets servent de bains d'entraînement (sandboxes) : gestion de clients, encaissement, communication, rigueur quotidienne."],
  ["02", "Financement", "Chaque euro gagné finance le matériel et propulse les projets suivants, comme Black Silk."],
  ["03", "Compétences", "Coder de vrais outils, résoudre des bugs sous pression, tenir une discipline de travail : les briques techniques et humaines de Log Horizon."],
  ["04", "Lancement", "Log Horizon naît avec une architecture logicielle complexe, de la R&D, de la gestion de communauté et des systèmes autonomes."],
];
export function Strategy({ d }: { d: SiteData }) {
  const im = d.content.images.strategy;
  return (
    <section id="strategie" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHead kicker="La méthode" title={<>Des sandboxes <span className="grad-text">vers l'horizon</span></>} />
      <div className="grid items-start gap-10 lg:grid-cols-5">
        <Reveal className="relative hidden min-h-[420px] overflow-hidden rounded-[2rem] border border-white/10 lg:sticky lg:top-24 lg:col-span-2 lg:block">
          <Img src={im?.url} alt={im?.alt || ""} sizes="40vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-bg/60 to-transparent" />
        </Reveal>
        <ol className="relative space-y-6 lg:col-span-3">
          <div aria-hidden="true" className="absolute bottom-2 left-5 top-2 w-px bg-gradient-to-b from-a/60 via-white/10 to-transparent" />
          {STEPS.map(([n, t, x], i) => (
            <Reveal key={n} delay={i * 0.08}>
              <li className="relative pl-16">
                <span className="absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-bg font-display text-xs font-black text-accent">{n}</span>
                <div className="card rounded-3xl p-6"><h3 className="text-lg font-bold text-white">{t}</h3><p className="mt-2 text-sm leading-relaxed text-neutral-300">{x}</p></div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─────────── AVIS ─────────── */
function ReviewCard({ r }: { r: Review }) {
  return (
    <figure className="card flex h-full flex-col rounded-3xl p-6">
      <Stars n={Math.max(1, Math.min(5, r.rating || 5))} />
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-neutral-200">« {r.text} »</blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-a to-b text-sm font-black text-on">
          {r.avatar_url ? <img src={r.avatar_url} alt="" className="h-full w-full object-cover" /> : r.author?.[0]}
        </span>
        <span className="text-sm"><b className="block text-white">{r.author}</b><span className="text-neutral-400">{r.role}</span></span>
        {r.source_url && <a href={ext(r.source_url)} target="_blank" rel="noopener noreferrer nofollow" className="ml-auto text-xs font-semibold text-accent underline underline-offset-2">Source ↗</a>}
      </figcaption>
    </figure>
  );
}
export function Reviews({ d }: { d: SiteData }) {
  const im = d.content.images.reviews;
  return (
    <section id="avis" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHead kicker="Preuve sociale" title={<>Ils en <span className="grad-text">parlent</span></>} sub="Avis de clients et partenaires des projets tremplins." />
      {d.reviews.length ? (
        <div className="grid gap-6 md:grid-cols-3">{d.reviews.map((r, i) => <Reveal key={r.id} delay={i * 0.06}><ReviewCard r={r} /></Reveal>)}</div>
      ) : (
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10">
            <Img src={im?.url} alt="" className="object-cover opacity-25" /><div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/40" />
            <div className="relative max-w-xl p-8 md:p-12"><h3 className="text-2xl font-bold text-white">Les premiers avis arrivent.</h3><p className="mt-3 text-neutral-300">Tu as travaillé avec un des projets ? Ton retour apparaîtra ici.</p><a href="#contact" className="btn btn-primary mt-6">Laisser un retour</a></div>
          </div>
        </Reveal>
      )}
    </section>
  );
}

/* ─────────── FAQ ─────────── */
export function Faq({ d }: { d: SiteData }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
      <SectionHead kicker="Questions fréquentes" title="FAQ" />
      <div className="space-y-3">
        {d.content.faq.map((f, i) => (
          <div key={f.q} className="card rounded-2xl">
            <h3>
              <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)} className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-white">
                {f.q}<span aria-hidden="true" className={`text-accent transition ${open === i ? "rotate-45" : ""}`}>+</span>
              </button>
            </h3>
            <div id={`faq-${i}`} role="region" className={`grid transition-[grid-template-rows] duration-300 ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden"><p className="px-6 pb-5 text-sm leading-relaxed text-neutral-300">{f.a}</p></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─────────── CONTACT / WAITLIST ─────────── */
type Kind = "contact" | "waitlist";
export function Contact({ d }: { d: SiteData }) {
  const im = d.content.images.contact;
  const [kind, setKind] = useState<Kind>("waitlist");
  const [f, setF] = useState({ name: "", email: "", message: "", website: "", ok: false });
  const [touched, setTouched] = useState(false);
  const [st, setSt] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const t0 = useRef(Date.now());
  const err = {
    name: f.name.trim().length < 2 ? "Indique ton nom (2 caractères minimum)." : "",
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) ? "" : "Adresse e-mail invalide.",
    message: kind === "contact" && f.message.trim().length < 10 ? "Ton message doit faire 10 caractères minimum." : "",
    ok: f.ok ? "" : "Coche la case pour accepter le traitement de tes données.",
  };
  const valid = !Object.values(err).some(Boolean);
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setTouched(true);
    if (!valid) return;
    setSt("loading");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, name: f.name, email: f.email, message: f.message, website: f.website, elapsed: Date.now() - t0.current }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Une erreur est survenue.");
      setSt("done"); track("contact_submit", { kind });
    } catch (x: any) { setSt("error"); setMsg(x.message); }
  }
  const E = ({ k }: { k: keyof typeof err }) => touched && err[k] ? <p id={`e-${k}`} role="alert" className="mt-1.5 text-xs text-red-400">{err[k]}</p> : null;

  return (
    <section id="contact" className="relative mx-auto max-w-6xl px-6 py-24">
      <SectionHead kicker="Join the movement" title={<>Rejoins <span className="grad-text">l'horizon</span></>} sub="Un message, une idée de tendance, ou simplement suivre l'aventure : tout part d'ici." />
      <div className="grid gap-8 lg:grid-cols-5">
        <Reveal className="relative hidden min-h-[360px] overflow-hidden rounded-[2rem] border border-white/10 lg:col-span-2 lg:block">
          <Img src={im?.url} alt={im?.alt || ""} sizes="40vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-bg/70 to-transparent" />
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-3">
          <div className="glass rounded-[2rem] p-6 md:p-10">
            {st === "done" ? (
              <div role="status" className="py-10 text-center"><div className="text-5xl">✅</div><h3 className="mt-4 text-2xl font-bold text-white">Bien reçu !</h3><p className="mt-2 text-neutral-300">Un e-mail de confirmation vient de partir. À très vite.</p></div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div role="tablist" aria-label="Type de demande" className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-black/40 p-1.5">
                  {([["waitlist", "Rejoindre la waitlist"], ["contact", "Écrire un message"]] as [Kind, string][]).map(([k, l]) => (
                    <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`min-h-[44px] rounded-xl text-sm font-bold transition ${kind === k ? "bg-gradient-to-r from-a to-b text-on" : "text-neutral-300 hover:bg-white/5"}`}>{l}</button>
                  ))}
                </div>
                <div className="space-y-4">
                  <div><label className="label" htmlFor="c-name">Nom</label><input id="c-name" className="input" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} aria-invalid={touched && !!err.name} aria-describedby="e-name" /><E k="name" /></div>
                  <div><label className="label" htmlFor="c-mail">E-mail</label><input id="c-mail" type="email" className="input" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} aria-invalid={touched && !!err.email} aria-describedby="e-email" /><E k="email" /></div>
                  {kind === "contact" && <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" rows={5} className="input" value={f.message} onChange={(e) => set("message", e.target.value)} aria-invalid={touched && !!err.message} aria-describedby="e-message" /><E k="message" /></div>}
                  {/* Honeypot anti-spam : invisible pour les humains */}
                  <div aria-hidden="true" className="absolute -left-[9999px]"><label>Ne pas remplir<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} /></label></div>
                  <label className="flex min-h-[44px] items-start gap-3 text-xs text-neutral-300"><input type="checkbox" checked={f.ok} onChange={(e) => set("ok", e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--a))]" aria-describedby="e-ok" />
                    <span>J'accepte que mes données soient utilisées pour répondre à ma demande (<a href="/confidentialite" className="text-accent underline">politique de confidentialité</a>).</span></label>
                  <E k="ok" />
                </div>
                {st === "error" && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{msg} <button type="button" className="font-bold underline" onClick={() => setSt("idle")}>Réessayer</button></p>}
                <button type="submit" disabled={st === "loading"} className="btn btn-primary mt-6 w-full">{st === "loading" ? <><span className="spin" /> Envoi…</> : kind === "waitlist" ? "Je rejoins l'aventure" : "Envoyer le message"}</button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────── FOOTER ─────────── */
const SOCIAL: [string, string][] = [["instagram", "Instagram"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"], ["x", "X"]];
export function Footer({ d }: { d: SiteData }) {
  const { content: c, projects } = d;
  const soc = SOCIAL.filter(([k]) => c.social[k]);
  return (
    <footer className="relative border-t border-white/10 bg-black/30">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5"><Logo src={c.logo} /><Wordmark /></div>
          <p className="mt-4 max-w-sm text-sm text-neutral-400">{c.slogan}</p>
          {soc.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{soc.map(([k, l]) => <a key={k} href={ext(c.social[k])} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">{l}</a>)}</div>}
        </div>
        <nav aria-label="Projets"><h2 className="label">Projets</h2><ul className="space-y-1">{projects.map((p) => <li key={p.id}><a href="#projets" className="inline-flex min-h-[36px] items-center text-sm text-neutral-300 hover:text-white">{p.name}</a></li>)}</ul></nav>
        <nav aria-label="Légal"><h2 className="label">Informations</h2><ul className="space-y-1 text-sm text-neutral-300">
          <li><a className="inline-flex min-h-[36px] items-center hover:text-white" href="/mentions-legales">Mentions légales</a></li>
          <li><a className="inline-flex min-h-[36px] items-center hover:text-white" href="/confidentialite">Confidentialité</a></li>
          <li><a className="inline-flex min-h-[36px] items-center hover:text-white" href="/cgu">CGU</a></li>
          <li><button type="button" className="inline-flex min-h-[36px] items-center hover:text-white" onClick={() => dispatchEvent(new Event("lh-cookies"))}>Gestion des cookies</button></li>
          <li><a className="inline-flex min-h-[36px] items-center text-neutral-500 hover:text-white" href="/admin">Espace admin</a></li>
        </ul></nav>
      </div>
      <div className="border-t border-white/5 px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between text-xs text-neutral-500">
          <span>© {new Date().getFullYear()} Log Horizon — Tous droits réservés.</span>
          <a href="#top" className="btn btn-ghost btn-sm" aria-label="Retour en haut de page">↑ Haut</a>
        </div>
      </div>
    </footer>
  );
}

/* ─────────── Bandeau d'erreur de données ─────────── */
export function DataError() {
  return (
    <div role="alert" className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-3 text-sm text-amber-200">
      Les données en direct sont momentanément indisponibles (contenu de secours affiché).
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => location.reload()}>Réessayer</button>
    </div>
  );
}
