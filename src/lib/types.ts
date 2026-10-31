import defaults from "../../data/defaults.json";

export type Img = { url: string; alt: string };
export type Content = {
  logo: string; favicon: string; slogan: string; tagline: string; vision: string; manifesto: string; cookiePolicy: string; theme: string;
  customTheme: { bg: string; surface: string; a: string; b: string; accent: string };
  images: Record<string, Img>; social: Record<string, string>; legal: Record<string, string>; faq: { q: string; a: string }[];
};
export type Project = { id: string; position: number; name: string; status: string; tag: string; icon: string; image_url: string; logo_url: string; site_url: string; button_label: string; description: string; details: string[] };
export type Trend = { id?: string; position: number; kicker: string; title: string; body: string; image_url: string; cta_label: string; cta_url: string; published: boolean };
export type Review = { id: string; position: number; author: string; role: string; text: string; rating: number; source_url: string; avatar_url: string; published: boolean };
export type SiteData = { content: Content; projects: Project[]; trends: Trend[]; reviews: Review[]; error: boolean; live: boolean };

export const DEFAULTS = defaults as unknown as { content: Content; projects: Project[]; trends: Trend[] };

/** Complète les champs manquants (données sauvegardées avant une mise à jour du site). */
export function mergeContent(d: any): Content {
  const c = DEFAULTS.content;
  return {
    ...c, ...d,
    images: { ...c.images, ...(d?.images || {}) },
    social: { ...c.social, ...(d?.social || {}) },
    legal: { ...c.legal, ...(d?.legal || {}) },
    customTheme: { ...c.customTheme, ...(d?.customTheme || {}) },
    faq: d?.faq?.length ? d.faq : c.faq,
  };
}
