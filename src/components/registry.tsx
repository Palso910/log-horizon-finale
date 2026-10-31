// REGISTRE DES SECTIONS — le cœur « tendances » de Log Horizon.
// Ajouter une section = 1 composant + 1 ligne ici (l'ordre ci-dessous = l'ordre sur la page).
// `label` renseigné → lien dans la navigation. `show` → affichage conditionnel.
import type { SiteData } from "@/lib/types";
import { Contact, Faq, Manifesto, Projects, Reviews, Strategy, Trends, Vision } from "./Sections";

export type SectionDef = { id: string; label?: string; show?: (d: SiteData) => boolean; C: (p: { d: SiteData }) => JSX.Element };

export const SECTIONS: SectionDef[] = [
  { id: "vision", label: "Vision", C: Vision },
  { id: "projets", label: "Projets", C: Projects },
  { id: "tendances", label: "Tendances", show: (d) => d.trends.length > 0, C: Trends },
  { id: "manifeste", C: Manifesto },
  { id: "strategie", label: "Stratégie", C: Strategy },
  { id: "avis", label: "Avis", C: Reviews },
  { id: "faq", label: "FAQ", C: Faq },
  { id: "contact", label: "Contact", C: Contact },
];
