// Sauvegarde JSON de toutes les tables → ./backups/AAAA-MM-JJ/  (npm run backup)
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const dir = `backups/${new Date().toISOString().slice(0, 10)}`;
fs.mkdirSync(dir, { recursive: true });
for (const t of ["site_content", "projects", "trends", "reviews", "messages", "consents", "admins"]) {
  const { data, error } = await sb.from(t).select("*");
  if (error) { console.error(t, error.message); continue; }
  fs.writeFileSync(`${dir}/${t}.json`, JSON.stringify(data, null, 2));
  console.log(`✓ ${t} (${data.length})`);
}
console.log("Les images sont dans Supabase Storage (bucket site-media) : télécharge-les depuis le dashboard si besoin.");
