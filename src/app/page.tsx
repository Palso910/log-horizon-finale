import { getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/config";
import { Nav } from "@/components/Nav";
import { DataError, Footer, Hero } from "@/components/Sections";
import { SECTIONS } from "@/components/registry";

const NAV = SECTIONS.filter((s) => s.label).map((s) => ({ id: s.id, label: s.label! }));

export default async function Home() {
  const d = await getSiteData();
  // Données structurées schema.org (SEO) : Organization + liste des projets
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: "Log Horizon", url: SITE_URL, slogan: d.content.slogan, description: d.content.tagline, logo: `${SITE_URL}/icons/icon-512.png`, sameAs: Object.values(d.content.social).filter(Boolean) },
      { "@type": "ItemList", name: "Projets tremplins", itemListElement: d.projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, description: p.description })) },
    ],
  };
  return (
    <>
      <Nav links={NAV} logo={d.content.logo} />
      <main>
        {d.error && <DataError />}
        <Hero d={d} />
        {SECTIONS.filter((s) => !s.show || s.show(d)).map(({ id, C }) => <C key={id} d={d} />)}
      </main>
      <Footer d={d} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
