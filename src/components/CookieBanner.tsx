"use client";
// Consentement RGPD granulaire : refuser aussi visible qu'accepter, journalisé, révocable depuis le footer.
import { useEffect, useState } from "react";
import { CONSENT_KEY, getConsent, loadAnalytics } from "@/lib/analytics";

export function CookieBanner({ policy }: { policy: string }) {
  const [shown, setShown] = useState(false);
  const [details, setDetails] = useState(false);
  const [audience, setAudience] = useState(false);

  useEffect(() => {
    const c = getConsent();
    if (!c) setShown(true); else if (c === "all") loadAnalytics();
    const open = () => { setAudience(getConsent() === "all"); setDetails(true); setShown(true); };
    addEventListener("lh-cookies", open); return () => removeEventListener("lh-cookies", open);
  }, []);

  const choose = (choice: "all" | "essential") => {
    try { localStorage.setItem(CONSENT_KEY, choice); } catch {}
    fetch("/api/consent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ choice }) }).catch(() => {});
    if (choice === "all") loadAnalytics();
    setShown(false); setDetails(false);
  };
  if (!shown) return null;

  return (
    <div role="dialog" aria-label="Gestion des cookies" aria-live="polite" className="fixed inset-x-0 bottom-0 z-[80] px-4 pb-4">
      <div className="glass mx-auto max-w-4xl rounded-3xl bg-surface/95 p-5 shadow-2xl shadow-black/60 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex-1">
            <p className="font-display font-bold text-white">🍪 Ta vie privée, ton choix</p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-300">
              Cookies essentiels toujours actifs. La mesure d'audience n'est activée qu'avec ton accord.{" "}
              <button type="button" onClick={() => setDetails(!details)} className="font-semibold text-accent underline underline-offset-2">Personnaliser</button>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => choose("essential")}>Tout refuser</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => choose("all")}>Tout accepter</button>
          </div>
        </div>
        {details && (
          <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs text-neutral-300">
            <p>{policy}</p>
            <label className="flex min-h-[44px] items-center justify-between gap-3"><span><b className="text-white">Essentiels</b> — sécurité, mémorisation du choix</span><input type="checkbox" checked disabled className="h-5 w-5" aria-label="Essentiels (toujours actifs)" /></label>
            <label className="flex min-h-[44px] items-center justify-between gap-3"><span><b className="text-white">Mesure d'audience</b> — statistiques anonymes</span><input type="checkbox" checked={audience} onChange={(e) => setAudience(e.target.checked)} className="h-5 w-5 accent-[rgb(var(--a))]" /></label>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => choose(audience ? "all" : "essential")}>Enregistrer mon choix</button>
          </div>
        )}
      </div>
    </div>
  );
}
