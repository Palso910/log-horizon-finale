// 16 thèmes = design tokens (variables CSS). Le texte des boutons (--on) est choisi automatiquement
// (noir ou blanc) pour garder un contraste lisible, quel que soit le thème, même personnalisé.
export type Theme = { id: string; name: string; desc: string; bg: string; surface: string; a: string; b: string; accent: string };

export const THEMES: Theme[] = [
  { id: "fusion", name: "Sunset Or Noir", desc: "Or, orange et rouge sur noir profond — le thème signature.", bg: "#0A0A0A", surface: "#171717", a: "#F97316", b: "#EF4444", accent: "#F5C518" },
  { id: "arctique", name: "Glace arctique", desc: "Froide, précise, chirurgicale — très « architecture logicielle ».", bg: "#06121E", surface: "#0E1F2E", a: "#7DD3FC", b: "#38BDF8", accent: "#7DD3FC" },
  { id: "saphir", name: "Saphir royal", desc: "Noble, corporate tech — crédibilité investisseurs, accent or léger.", bg: "#050A1F", surface: "#0F1B3D", a: "#3B82F6", b: "#8B5CF6", accent: "#F5C518" },
  { id: "sakura", name: "Sakura nuit", desc: "Créative, audacieuse — écho streamers et Clout Lab.", bg: "#1A0B14", surface: "#2A1220", a: "#F472B6", b: "#A78BFA", accent: "#F472B6" },
  { id: "mono", name: "Monochrome ultime", desc: "Radical, minimal — un seul accent #FF4D00.", bg: "#000000", surface: "#262626", a: "#FF4D00", b: "#FF4D00", accent: "#FF4D00" },
  { id: "foret", name: "Forêt néon", desc: "Croissance, éco-tech — accent lime, parfait pour Silicon Harvest.", bg: "#07120D", surface: "#0B2118", a: "#34D399", b: "#14B8A6", accent: "#A3E635" },
  { id: "cyber", name: "Cyber stratégique", desc: "Futuriste, tech — l'esprit « sections selon les tendances ».", bg: "#020617", surface: "#0F172A", a: "#22D3EE", b: "#6366F1", accent: "#22D3EE" },
  { id: "ornoir", name: "Or noir luxueux", desc: "Premium, haute valeur — polyvalente, tous secteurs.", bg: "#0A0A0A", surface: "#171717", a: "#F5C518", b: "#E08010", accent: "#F5C518" },
  { id: "violet", name: "Néon violet créateur", desc: "Gaming/streaming — très cohérente avec Clout Lab.", bg: "#0B0613", surface: "#1A1025", a: "#A855F7", b: "#EC4899", accent: "#A855F7" },
  { id: "emeraude", name: "Émeraude performance", desc: "Croissance, énergie — chaque projet = une brique.", bg: "#04140D", surface: "#0B2118", a: "#10B981", b: "#06B6D4", accent: "#10B981" },
  { id: "sunset", name: "Sunset ambition", desc: "Passionnée, jeune entrepreneur — très punchy.", bg: "#150906", surface: "#241209", a: "#F97316", b: "#EF4444", accent: "#F97316" },
  { id: "carmin", name: "Carmin impérial", desc: "Intense et dominante — rouge profond, accent ambre.", bg: "#12060A", surface: "#20090F", a: "#E11D48", b: "#F43F5E", accent: "#FBBF24" },
  { id: "aurore", name: "Aurore boréale", desc: "Turquoise et indigo, touche rose — onirique mais net.", bg: "#060D14", surface: "#0C1B26", a: "#2DD4BF", b: "#818CF8", accent: "#F0ABFC" },
  { id: "abysses", name: "Abysses", desc: "Bleu océan profond — sérieux, stable, technologique.", bg: "#030B18", surface: "#07182E", a: "#0EA5E9", b: "#1D4ED8", accent: "#67E8F9" },
  { id: "desert", name: "Désert ambre", desc: "Chaleureuse et terrienne — ambre sur brun nuit.", bg: "#140D06", surface: "#231809", a: "#F59E0B", b: "#B45309", accent: "#FDE68A" },
  { id: "graphite", name: "Graphite chrome", desc: "Sobre et métallique — gris acier, blanc pur.", bg: "#0B0C0E", surface: "#1A1C20", a: "#E5E7EB", b: "#9CA3AF", accent: "#FFFFFF" },
];

const rgb = (h: string) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const tri = (h: string) => rgb(h).join(" ");
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (l1: number, l2: number) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

export function themeVars(t: Theme): Record<string, string> {
  const la = lum(t.a), lb = lum(t.b);
  const white = Math.min(contrast(1, la), contrast(1, lb)), black = Math.min(contrast(0, la), contrast(0, lb));
  return { "--bg": tri(t.bg), "--surface": tri(t.surface), "--a": tri(t.a), "--b": tri(t.b), "--accent": tri(t.accent), "--on": white >= black ? "255 255 255" : "10 10 10" };
}

export function resolveTheme(id: string, custom?: Partial<Theme>): Theme {
  if (id === "custom" && custom) return { ...THEMES[0], ...custom, id: "custom", name: "Personnalisé" };
  return THEMES.find((t) => t.id === id) || THEMES[0];
}
