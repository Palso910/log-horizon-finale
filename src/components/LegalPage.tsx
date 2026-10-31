import Link from "next/link";
import type { LegalDoc } from "@/lib/legal";
import { Logo, Wordmark } from "./ui";

export function LegalPage({ doc, logo }: { doc: LegalDoc; logo: string }) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5"><Logo src={logo} /><Wordmark /></Link>
      <h1 className="mt-10 text-4xl font-bold tracking-tight text-white md:text-5xl">{doc.title}</h1>
      <p className="mt-2 text-xs text-neutral-500">Dernière mise à jour : {new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</p>
      <div className="mt-10 space-y-8">
        {doc.sections.map((s) => (
          <section key={s.h}><h2 className="text-xl font-bold text-accent">{s.h}</h2>{s.p.map((t, i) => <p key={i} className="mt-3 leading-relaxed text-neutral-300">{t}</p>)}</section>
        ))}
      </div>
      <Link href="/" className="btn btn-primary mt-12">← Retour au site</Link>
    </main>
  );
}
