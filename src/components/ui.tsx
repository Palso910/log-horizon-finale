"use client";
// Atomes réutilisables (atomic design) : image, reveal, tilt 3D, badges, compteurs…
import Image from "next/image";
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ReactNode, useEffect, useRef, useState } from "react";

/** Image object-cover : next/image pour le local et Supabase, <img> pour les URL externes. Parent = relative. */
export function Img({ src, alt, className = "", priority = false, sizes = "100vw" }: { src?: string; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  if (!src) return null;
  const opt = src.startsWith("/") || src.includes(".supabase.co");
  return opt
    ? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} />
    : <img src={src} alt={alt} loading="lazy" className={"absolute inset-0 h-full w-full " + className} />;
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const rm = useReducedMotion();
  return (
    <motion.div initial={rm ? false : { opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease: "easeOut" }} className={className}>
      {children}
    </motion.div>
  );
}

/** Carte qui s'incline en 3D vers le pointeur (désactivée au tactile et en reduced-motion). */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const rm = useReducedMotion();
  const move = (e: React.PointerEvent) => {
    if (rm || e.pointerType === "touch" || !ref.current) return;
    const el = ref.current, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`); el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  return <div ref={ref} onPointerMove={move} onPointerLeave={() => { if (ref.current) ref.current.style.transform = ""; }} className={"tilt " + className}>{children}</div>;
}

export function Counter({ to, suffix = "" }: { to: number | string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState<number | string>(typeof to === "number" ? 0 : to);
  useEffect(() => {
    if (typeof to !== "number" || !inView) return;
    const c = animate(0, to, { duration: 1.4, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

export function Logo({ src, size = 36 }: { src?: string; size?: number }) {
  return (
    <span style={{ width: size, height: size }} className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-a to-b font-display text-sm font-black text-on">
      {src ? <Img src={src} alt="Log Horizon" sizes={`${size}px`} className="object-contain" /> : "LH"}
    </span>
  );
}

export const Wordmark = () => <span className="font-display text-lg font-bold tracking-tight text-white">Log<span className="text-accent">Horizon</span></span>;

const STATUS: Record<string, string> = {
  "En cours": "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  "Standby": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  "En réflexion": "bg-sky-500/15 text-sky-300 border-sky-500/30",
  "Lancement": "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
};
export const Badge = ({ status }: { status: string }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur ${STATUS[status] || STATUS["Standby"]}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />{status}
  </span>
);

export const Stars = ({ n }: { n: number }) => (
  <span role="img" aria-label={`${n} sur 5`} className="text-accent">{"★".repeat(n)}<span className="text-white/20">{"★".repeat(5 - n)}</span></span>
);

export function SectionHead({ kicker, title, sub }: { kicker: string; title: ReactNode; sub?: string }) {
  return (
    <Reveal className="mb-12 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">{kicker}</p>
      <h2 className="mt-4 text-4xl font-bold tracking-tight text-white md:text-5xl">{title}</h2>
      {sub && <p className="mx-auto mt-5 max-w-2xl text-neutral-400">{sub}</p>}
    </Reveal>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div aria-hidden="true" style={{ scaleX: x }} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-a to-b" />;
}

/** Preloader en CSS pur (1 s) : ne peut jamais rester bloqué, même sans JavaScript. */
export const Preloader = () => (
  <div aria-hidden="true" className="preloader pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-bg">
    <div className="pre-logo"><Logo size={72} /></div>
  </div>
);

export function SwRegister() {
  useEffect(() => { if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  return null;
}
