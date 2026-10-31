import Link from "next/link";
import { Logo, Wordmark } from "@/components/ui";

export const metadata = { title: "Page introuvable", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo size={56} />
      <p className="mt-8 font-display text-[9rem] font-black leading-none grad-text md:text-[12rem]">404</p>
      <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">Cet horizon n'existe pas (encore).</h1>
      <p className="mt-3 max-w-md text-neutral-400">La page demandée est introuvable. Peut-être une future section « tendance » ?</p>
      <Link href="/" className="btn btn-primary mt-8">← Retour à l'accueil</Link>
      <div className="mt-10 opacity-60"><Wordmark /></div>
    </main>
  );
}
