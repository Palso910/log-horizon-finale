import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/config";
import { resolveTheme, themeVars } from "@/lib/themes";
import { CookieBanner } from "@/components/CookieBanner";
import { Preloader, ScrollProgress, SwRegister } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  const { content: c } = await getSiteData();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `Log Horizon — ${c.slogan}`, template: "%s | Log Horizon" },
    description: c.tagline,
    alternates: { canonical: "/" },
    icons: {
      icon: c.favicon || "/icons/icon-192.png",
      shortcut: c.favicon || "/icons/icon-192.png",
      apple: c.favicon || "/icons/icon-192.png",
    },
    openGraph: { type: "website", siteName: "Log Horizon", locale: "fr_FR", title: `Log Horizon — ${c.slogan}`, description: c.tagline, url: SITE_URL },
    twitter: { card: "summary_large_image", title: "Log Horizon", description: c.tagline },
    appleWebApp: { capable: true, title: "Log Horizon", statusBarStyle: "black-translucent" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { content: c } = await getSiteData();
  return { themeColor: resolveTheme(c.theme, c.customTheme).bg, width: "device-width", initialScale: 1 };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { content: c } = await getSiteData();
  const theme = resolveTheme(c.theme, c.customTheme);
  return (
    <html lang="fr" style={themeVars(theme) as React.CSSProperties}>
      <body>
        <Preloader />
        <ScrollProgress />
        {/* Halos + grille d'ambiance (pilotés par le thème) */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-a/10 blur-[140px]" />
          <div className="absolute -bottom-56 -left-40 h-[420px] w-[420px] rounded-full bg-b/15 blur-[120px]" />
          <div className="absolute -right-40 top-1/3 h-[380px] w-[380px] rounded-full bg-accent/10 blur-[120px]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        </div>
        {children}
        <CookieBanner policy={c.cookiePolicy} />
        <SwRegister />
      </body>
    </html>
  );
}
