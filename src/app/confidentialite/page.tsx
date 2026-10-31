import { getSiteData } from "@/lib/data";
import { privacy } from "@/lib/legal";
import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Politique de confidentialité", alternates: { canonical: "/confidentialite" } };

export default async function Page() {
  const { content } = await getSiteData();
  return <LegalPage doc={privacy(content)} logo={content.logo} />;
}
