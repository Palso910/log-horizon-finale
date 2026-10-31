// Plan de tracking : AUCUN script de mesure n'est chargé et aucun événement n'est envoyé
// tant que le visiteur n'a pas choisi « Tout accepter » / activé la mesure d'audience.
// Événements : cta_click {id}, project_visit {project}, section_view (auto), contact_submit {kind}.
export const CONSENT_KEY = "lh_consent";

export const getConsent = (): string | null => { try { return localStorage.getItem(CONSENT_KEY); } catch { return null; } };

export function loadAnalytics() {
  const d = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!d || document.getElementById("plausible")) return;
  const s = document.createElement("script");
  s.id = "plausible"; s.defer = true; s.dataset.domain = d; s.src = "https://plausible.io/js/script.js";
  document.head.appendChild(s);
}

export function track(event: string, props?: Record<string, string | number>) {
  if (getConsent() !== "all") return;
  (window as any).plausible?.(event, { props });
}
