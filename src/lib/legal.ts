// Textes légaux (modèles complets, alimentés par l'onglet Contenu > Informations légales de l'admin).
// ⚠️ Ce sont des modèles : fais-les relire (CNIL / avocat) avant une exploitation commerciale.
import type { Content } from "./types";

export type LegalDoc = { title: string; sections: { h: string; p: string[] }[] };
const v = (s?: string, ph = "[à renseigner]") => (s && s.trim() ? s.trim() : ph);

export function mentions(c: Content): LegalDoc {
  const l = c.legal;
  return { title: "Mentions légales", sections: [
    { h: "Éditeur du site", p: [`${v(l.company)} — ${v(l.form)}`, `SIRET : ${v(l.siret, "[SIRET à renseigner]")}`, `Adresse : ${v(l.address)}`, `Contact : ${v(l.email)}`, `Directeur de la publication : ${v(l.director)}`] },
    { h: "Hébergement", p: [`Site hébergé par ${v(l.host)}.`, "Base de données et fichiers : Supabase Inc. (infrastructure cloud)."] },
    { h: "Propriété intellectuelle", p: ["L'ensemble du contenu du site (textes, logos, images, code) est protégé par le droit d'auteur. Toute reproduction sans autorisation écrite est interdite."] },
    { h: "Responsabilité", p: ["L'éditeur s'efforce de fournir des informations exactes mais ne peut garantir leur exhaustivité. Les liens externes (sites des projets, réseaux sociaux) sont hors de son contrôle."] },
    { h: "Droit applicable", p: ["Le présent site est soumis au droit français."] },
  ] };
}

export function privacy(c: Content): LegalDoc {
  const l = c.legal;
  return { title: "Politique de confidentialité", sections: [
    { h: "Responsable du traitement", p: [`${v(l.company)} — ${v(l.email, "[e-mail à renseigner]")}`] },
    { h: "Données collectées et finalités", p: [
      "Formulaire de contact / waitlist : nom, e-mail, message — pour répondre à ta demande et te tenir informé (base légale : consentement, art. 6.1.a RGPD).",
      "Journal de consentement aux cookies : ton choix et la date — pour prouver le respect de ton choix (obligation légale / intérêt légitime).",
      "Mesure d'audience (uniquement si tu l'acceptes) : statistiques anonymes de fréquentation.",
    ] },
    { h: "Durées de conservation", p: ["Messages et inscriptions : 3 ans après le dernier contact. Journal de consentement : 13 mois. Tu peux demander la suppression à tout moment."] },
    { h: "Destinataires et sous-traitants", p: ["Vercel (hébergement), Supabase (base de données), Resend (envoi d'e-mails transactionnels), Plausible (mesure d'audience, si accepté). Certains peuvent traiter des données hors UE, avec des garanties appropriées (clauses contractuelles types)."] },
    { h: "Tes droits", p: [`Accès, rectification, effacement, opposition, limitation, portabilité : écris à ${v(l.email, "l'adresse de contact")}. Tu peux aussi introduire une réclamation auprès de la CNIL (cnil.fr).`] },
    { h: "Cookies", p: [c.cookiePolicy, "Tu peux modifier ton choix à tout moment via « Gestion des cookies » en bas de chaque page."] },
    { h: "Sécurité", p: ["Connexion chiffrée (HTTPS), accès administrateur protégé et limité, données stockées avec contrôle d'accès strict (Row Level Security)."] },
  ] };
}

export function cgu(c: Content): LegalDoc {
  return { title: "Conditions générales d'utilisation", sections: [
    { h: "Objet", p: [`Les présentes CGU encadrent l'accès et l'utilisation du site ${v(c.legal.company, "Log Horizon")}, vitrine de l'entreprise et de ses projets.`] },
    { h: "Accès au site", p: ["Le site est accessible gratuitement, 24 h/24, sauf maintenance ou force majeure. L'éditeur peut suspendre ou modifier le site sans préavis."] },
    { h: "Utilisation", p: ["L'utilisateur s'engage à ne pas perturber le fonctionnement du site, ne pas tenter d'accéder aux espaces réservés et ne pas envoyer de contenu illicite ou trompeur via les formulaires."] },
    { h: "Avis et contenus publiés", p: ["Les avis affichés proviennent de clients ou partenaires réels et sont publiés avec leur accord. Une source est indiquée lorsque l'avis a été repris d'une plateforme."] },
    { h: "Propriété intellectuelle", p: ["Les contenus du site restent la propriété de l'éditeur ou de leurs ayants droit. Toute réutilisation nécessite une autorisation préalable."] },
    { h: "Données personnelles", p: ["Le traitement des données est décrit dans la politique de confidentialité."] },
    { h: "Modification et droit applicable", p: ["Les CGU peuvent être modifiées à tout moment. Elles sont soumises au droit français ; les tribunaux français sont compétents."] },
  ] };
}
