import { getSiteData } from "@/lib/data";
import { mentions } from "@/lib/legal";
import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales" } };

export default async function Page() {
  const { content } = await getSiteData();
  return <LegalPage doc={mentions(content)} logo={content.logo} />;
}
