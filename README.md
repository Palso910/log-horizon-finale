# Log Horizon — site officiel

Next.js 14 (App Router) · TypeScript · Tailwind · Supabase (Auth, base, Storage) · Vercel.
Thème sombre premium, 16 palettes (+ personnalisée), hero 3D, boutons 3D, admin complet, SEO, RGPD, PWA.

## 1. Lancer en local (2 min)

```bash
npm install
cp .env.example .env.local     # puis remplis les clés (étape 2)
npm run dev                    # http://localhost:3000
```
Sans clés Supabase, le site s'affiche quand même avec le contenu par défaut (l'admin et le formulaire demandent Supabase).

## 2. Brancher Supabase (10 min, une seule fois)

1. Crée un projet sur [supabase.com](https://supabase.com).
2. **SQL Editor** → colle et exécute `supabase/schema.sql`, puis `supabase/seed.sql` (contenu initial : projets, tendances, textes).
3. **Authentication > Users > Add user** : crée ton compte admin (e-mail + mot de passe fort).
4. **Authentication > Sign In / Providers** : désactive « Allow new users to sign up » (personne d'autre ne doit pouvoir créer de compte).
5. **SQL Editor** : `insert into admins (email) values ('ton-email@exemple.com');` (le même e-mail qu'à l'étape 3).
6. **Settings > API** : copie `Project URL`, `anon key` et `service_role key` dans `.env.local` :
   - `NEXT_PUBLIC_SUPABASE_URL` (= ton « SUPABASE_URL »), `NEXT_PUBLIC_SUPABASE_ANON_KEY` (= « SUPABASE_ANON_KEY »)
   - `SUPABASE_SERVICE_ROLE_KEY` — **secrète**, serveur uniquement.
7. (Recommandé) **Authentication > Rate Limits** : garde les limites par défaut ; ajoute un CAPTCHA si tu vois des tentatives.

Admin : `https://ton-site/admin` (lien discret « Espace admin » dans le footer).

## 3. Déployer sur GitHub + Vercel

```bash
git init && git add . && git commit -m "Log Horizon"
# crée un dépôt vide sur github.com puis :
git remote add origin https://github.com/TOI/log-horizon.git && git push -u origin main
```
Sur [vercel.com](https://vercel.com) : **Add New > Project** → importe le dépôt → **Environment Variables** : colle toutes les variables de `.env.example` → **Deploy**.
Chaque `git push` redéploie automatiquement. Ajoute ton domaine dans **Settings > Domains** et mets `NEXT_PUBLIC_SITE_URL` à jour (sitemap, canoniques, Open Graph). Après tout changement de variable : **Redeploy**.

## 4. Mettre à jour le site

| Je veux changer… | Où |
|---|---|
| Projets (statut, texte, logo, couverture, site lié, ordre) | Admin > **Projets** |
| Slogan, accroche, vision, manifeste, FAQ, réseaux, infos légales | Admin > **Contenu** |
| Logo | Admin > **Contenu** (haut de page) |
| Images de mise en page (fond hero, vision, stratégie…) | Admin > **Galerie** |
| Nouvelle section « tendance » (sans code) | Admin > **Tendances** > + Ajouter |
| Avis (un par un ou import en masse) | Admin > **Avis** |
| Palette | Admin > **Thème** |
| Messages / waitlist reçus | Admin > **Messages** |

### Ajouter une section « tendance » en code
1. Crée ton composant dans `src/components/Sections.tsx` : `export function MaSection({ d }: { d: SiteData }) { … }`
2. Ajoute **une ligne** dans `src/components/registry.tsx` : `{ id: "ma-section", label: "Ma section", C: MaSection }`.
   Elle apparaît dans la page **et** dans la navigation (avec indicateur de section active). C'est tout.

## 5. Sauvegarde
- **Base** : `npm run backup` (Node ≥ 20.6, `.env.local` rempli) → JSON dans `backups/AAAA-MM-JJ/`. Supabase fait aussi ses propres backups quotidiens (plan Pro) ; fais un export avant toute grosse modification.
- **Images** : bucket Storage `site-media` (dashboard Supabase > Storage > téléchargement).
- **Code** : GitHub.

## 6. Ce qui est inclus
- **SEO** : un seul H1, métadonnées + Open Graph, canoniques, `sitemap.xml` et `robots.txt` auto, JSON-LD schema.org.
- **PWA** : manifest, icônes (favicon.ico, Apple touch, 192/512/maskable), service worker (accueil consultable hors-ligne).
- **404 personnalisée**, **pages légales** (mentions, confidentialité RGPD, CGU) alimentées par l'admin.
- **Formulaire** : honeypot + délai minimum + rate limiting + validation serveur, e-mail de confirmation (Resend, optionnel).
- **Sécurité** : CSP, X-Frame-Options, HSTS (HTTPS forcé), nosniff, Permissions-Policy ; admin = Supabase Auth + RLS (`is_admin()`), tentatives de connexion limitées (5 / 15 min / IP), clé service jamais exposée au navigateur.
- **RGPD** : consentement granulaire (refuser = accepter en visibilité), journal `consents`, révocable depuis le footer ; aucun script de mesure avant accord.
- **États de chargement/erreur** : skeletons, bandeau « Réessayer » si les données live échouent (contenu de secours affiché).
- **Accessibilité** : zones tactiles ≥ 44 px, focus visible, ARIA, navigation clavier, contraste du texte des boutons calculé automatiquement, `prefers-reduced-motion` respecté.

### Plan de tracking (Plausible, après consentement uniquement)
| Événement | Déclencheur |
|---|---|
| `cta_click` {id} | boutons du hero et de la nav |
| `project_visit` {project} | clic « Visiter le site ↗ » |
| `contact_submit` {kind} | formulaire envoyé (contact / waitlist) |

Active-le en renseignant `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`.

## 7. À savoir (honnêteté technique)
- Le **rate limiting** est en mémoire (par instance serverless) : efficace contre le spam courant, pas absolu. Pour un blocage strict, branche Upstash Redis dans `src/lib/rate.ts`. Les protections de Supabase Auth (rate limits, CAPTCHA) restent la ligne principale pour l'admin.
- Les **textes légaux sont des modèles** : renseigne ton SIRET, ton adresse et ton e-mail (Admin > Contenu) et fais-les relire avant une exploitation commerciale.
- **Avis** : n'importe que des avis réels et vérifiables, avec leur source — les faux avis sont sanctionnés en France.
- **Tests** : `npm run build && npm start`, puis Lighthouse (Chrome DevTools) sur mobile et desktop ; teste Chrome, Firefox, Safari, et mobile/tablette/desktop (DevTools > mode appareil).

## Structure
```
src/app/            pages (accueil, légal, admin, 404), sitemap, robots, manifest, API (contact, consent, login)
src/components/     Sections.tsx · registry.tsx (sections) · Nav · Hero3D · CookieBanner · AdminApp · ui.tsx (atomes)
src/lib/            themes (16 palettes) · data (Supabase) · types · legal · analytics · rate
data/defaults.json  contenu par défaut (source du seed.sql : npm run seed:sql)
supabase/           schema.sql (tables + RLS + Storage) · seed.sql
public/             images optimisées, icônes PWA, sw.js
```
