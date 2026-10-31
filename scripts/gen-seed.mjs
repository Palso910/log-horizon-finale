// Génère supabase/seed.sql depuis data/defaults.json  →  npm run seed:sql
import fs from "node:fs";
const d = JSON.parse(fs.readFileSync("data/defaults.json", "utf8"));
const q = (v) => "'" + String(v ?? "").replace(/'/g, "''") + "'";
let s = "-- Généré par scripts/gen-seed.mjs — à exécuter APRÈS schema.sql\n";
s += `insert into site_content (id, data) values (1, ${q(JSON.stringify(d.content))}::jsonb) on conflict (id) do nothing;\n\n`;
for (const p of d.projects) {
  s += `insert into projects (id, position, name, status, tag, icon, image_url, logo_url, site_url, button_label, description, details) values (${[p.id, p.position, p.name, p.status, p.tag, p.icon, p.image_url, p.logo_url, p.site_url, p.button_label, p.description].map((x, i) => (i === 1 ? x : q(x))).join(", ")}, ${q(JSON.stringify(p.details))}::jsonb) on conflict (id) do nothing;\n`;
}
s += "\n";
for (const t of d.trends) {
  s += `insert into trends (position, kicker, title, body, image_url, cta_label, cta_url, published) values (${t.position}, ${q(t.kicker)}, ${q(t.title)}, ${q(t.body)}, ${q(t.image_url)}, ${q(t.cta_label)}, ${q(t.cta_url)}, ${t.published});\n`;
}
fs.writeFileSync("supabase/seed.sql", s);
console.log("supabase/seed.sql généré");
