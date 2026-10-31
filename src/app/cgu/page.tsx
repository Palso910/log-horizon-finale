import { getSiteData } from "@/lib/data";
import { cgu } from "@/lib/legal";
import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "CGU", alternates: { canonical: "/cgu" } };

export default async function Page() {
  const { content } = await getSiteData();
  return <LegalPage doc={cgu(content)} logo={content.logo} />;
}
