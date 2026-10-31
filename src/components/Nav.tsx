"use client";
// Navigation sticky glassmorphism + indicateur de section active + drawer mobile plein écran.
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo, Wordmark } from "./ui";
import { track } from "@/lib/analytics";

export function Nav({ links, logo }: { links: { id: string; label: string }[]; logo: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => { const f = () => setScrolled(scrollY > 24); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((l) => { const el = document.getElementById(l.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [links]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [open]);

  return (
    <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${scrolled ? "border-white/10 bg-bg/80 shadow-lg shadow-black/30 backdrop-blur-2xl" : "border-transparent bg-bg/30 backdrop-blur-md"}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-2.5" aria-label="Log Horizon — accueil"><Logo src={logo} /><Wordmark /></a>
        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`} aria-current={active === l.id ? "true" : undefined}
              className={`relative inline-flex min-h-[44px] items-center px-3 text-sm font-medium transition hover:text-white ${active === l.id ? "text-white" : "text-neutral-400"}`}>
              {l.label}
              {active === l.id && <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-px h-0.5 rounded bg-gradient-to-r from-a to-b" />}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#contact" onClick={() => track("cta_click", { id: "nav_join" })} className="btn btn-primary btn-sm hidden sm:inline-flex">Rejoindre le mouvement</a>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="drawer" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            className="relative z-[70] flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 lg:hidden">
            <span className={`h-0.5 w-5 rounded bg-white transition ${open ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`h-0.5 w-5 rounded bg-white transition ${open ? "opacity-0" : ""}`} />
            <span className={`h-0.5 w-5 rounded bg-white transition ${open ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div id="drawer" role="dialog" aria-modal="true" aria-label="Menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[65] flex flex-col justify-center gap-2 bg-bg/95 px-8 backdrop-blur-2xl lg:hidden">
            {links.map((l, i) => (
              <motion.a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}
                className="font-display text-4xl font-bold text-white">{l.label}</motion.a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary mt-6 self-start">Rejoindre le mouvement</a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
