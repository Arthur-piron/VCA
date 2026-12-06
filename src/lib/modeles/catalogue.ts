/** Catalogue de documents types d'association. Rien n'est stocké : le texte est généré à la demande. */

export type Champ = {
  id: string;
  label: string;
  type?: "text" | "date" | "textarea" | "number";
  placeholder?: string;
  /** Prérempli depuis les données de l'asso. */
  source?: "asso" | "president";
};

export type Valeurs = Record<string, string>;

export type Modele = {
  id: string;
  titre: string;
  description: string;
  champs: Champ[];
  /** Fonction pure et tolérante : un champ vide devient un espace à compléter. */
  generer: (v: Valeurs) => string;
};

const A_COMPLETER = (nom: string) => `[${nom} à compléter]`;

/** Valeur nettoyée, ou repère « à compléter » si vide. */
const val = (v: Valeurs, id: string, nom: string) => (v[id] ?? "").trim() || A_COMPLETER(nom);

/** Date ISO (AAAA-MM-JJ) en français ; une saisie libre est conservée telle quelle. */
export function dateLongue(brut: string | undefined): string {
  const t = (brut ?? "").trim();
  if (!t) return A_COMPLETER("date");
  if (/^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t)))
    return new Date(`${t}T00:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
  return t;
}

const lignes = (...l: (string | false | undefined)[]) => l.filter((x) => x !== false && x !== undefined).join("\n");

const ASSO: Champ = { id: "asso", label: "Nom de l'association", source: "asso" };
const PRESIDENT: Champ = { id: "president", label: "Nom du président ou de la présidente", source: "president" };
const LIEU: Champ = { id: "lieu", label: "Lieu", placeholder: "Salle B12, campus" };

export const MODELES: Modele[] = [
  {
    id: "convocation-ag",
    titre: "Convocation d'assemblée générale",
    description: "Invitation des adhérents avec l'ordre du jour.",
    champs: [
      ASSO,
      PRESIDENT,
      { id: "date", label: "Date de l'AG", type: "date" },
      { id: "heure", label: "Heure", placeholder: "18h30" },
      LIEU,
      { id: "ordre", label: "Ordre du jour (un point par ligne)", type: "textarea", placeholder: "Rapport moral\nBilan financier\nÉlection du bureau" },
    ],
    generer: (v) => {
      const points = (v.ordre ?? "").split("\n").map((p) => p.trim()).filter(Boolean);
      return lignes(
        `Convocation à l'assemblée générale`,
        val(v, "asso", "association"),
        "",
        "Chers adhérents, chères adhérentes,",
        "",
        `Le bureau de ${val(v, "asso", "association")} a le plaisir de vous convier à l'assemblée générale qui se tiendra le ${dateLongue(v.date)} à ${val(v, "heure", "heure")}, ${val(v, "lieu", "lieu")}.`,
        "",
        "Ordre du jour :",
        ...(points.length ? points.map((p, i) => `${i + 1}. ${p}`) : [A_COMPLETER("ordre du jour")]),
        "",
        "Ta présence compte : chaque adhérent dispose d'une voix. Si tu ne peux pas venir, tu peux donner pouvoir à un autre adhérent.",
        "",
        "Cordialement,",
        val(v, "president", "président"),
        `Président(e) de ${val(v, "asso", "association")}`,
      );
    },
  },
  {
    id: "pv-ag",
    titre: "Procès-verbal d'assemblée générale",
    description: "Compte rendu officiel de l'AG et de ses votes.",
    champs: [
      ASSO,
      PRESIDENT,
      { id: "date", label: "Date de l'AG", type: "date" },
      LIEU,
      { id: "presents", label: "Nombre de présents ou représentés", type: "number" },
      { id: "secretaire", label: "Secrétaire de séance" },
      { id: "decisions", label: "Décisions et votes (un point par ligne)", type: "textarea", placeholder: "Rapport moral approuvé à l'unanimité" },
    ],
    generer: (v) => {
      const points = (v.decisions ?? "").split("\n").map((p) => p.trim()).filter(Boolean);
      return lignes(
        `Procès-verbal de l'assemblée générale du ${dateLongue(v.date)}`,
        val(v, "asso", "association"),
        "",
        `Le ${dateLongue(v.date)}, ${val(v, "lieu", "lieu")}, les adhérents de ${val(v, "asso", "association")} se sont réunis en assemblée générale sur convocation du bureau.`,
        `La séance est présidée par ${val(v, "president", "président")}. ${val(v, "secretaire", "secrétaire de séance")} est désigné(e) secrétaire de séance.`,
        `Nombre de membres présents ou représentés : ${val(v, "presents", "nombre de présents")}.`,
        "",
        "Délibérations et décisions :",
        ...(points.length ? points.map((p, i) => `${i + 1}. ${p}`) : [A_COMPLETER("décisions")]),
        "",
        "L'ordre du jour étant épuisé, la séance est levée.",
        "",
        `Le président : ${val(v, "president", "président")}`,
        `Le secrétaire de séance : ${val(v, "secretaire", "secrétaire de séance")}`,
      );
    },
  },
  {
    id: "subvention",
    titre: "Demande de subvention",
    description: "Lettre à un financeur pour un projet.",
    champs: [
      ASSO,
      PRESIDENT,
      { id: "financeur", label: "Organisme sollicité", placeholder: "Service de la vie étudiante" },
      { id: "projet", label: "Nom du projet" },
      { id: "date", label: "Date du projet", type: "date" },
      { id: "objet", label: "Objet et objectifs du projet", type: "textarea" },
      { id: "montant", label: "Montant demandé (€)", type: "number" },
      { id: "budget", label: "Budget total du projet (€)", type: "number" },
    ],
    generer: (v) =>
      lignes(
        `Objet : demande de subvention pour le projet « ${val(v, "projet", "nom du projet")} »`,
        "",
        `À l'attention de ${val(v, "financeur", "organisme")},`,
        "",
        `${val(v, "asso", "association")} sollicite votre soutien pour le projet « ${val(v, "projet", "nom du projet")} », prévu le ${dateLongue(v.date)}.`,
        "",
        "Présentation du projet :",
        val(v, "objet", "objet du projet"),
        "",
        `Le budget total s'élève à ${val(v, "budget", "budget")} €. Nous sollicitons une subvention de ${val(v, "montant", "montant")} €.`,
        "",
        "Nous restons à votre disposition pour tout complément d'information et vous remercions de l'attention portée à notre demande.",
        "",
        "Cordialement,",
        val(v, "president", "président"),
        `Président(e) de ${val(v, "asso", "association")}`,
      ),
  },
  {
    id: "convention-partenariat",
    titre: "Convention de partenariat",
    description: "Engagements réciproques entre l'asso et un partenaire.",
    champs: [
      ASSO,
      PRESIDENT,
      { id: "partenaire", label: "Nom du partenaire" },
      { id: "representant", label: "Représentant du partenaire" },
      { id: "date", label: "Date de signature", type: "date" },
      { id: "duree", label: "Durée", placeholder: "un an" },
      { id: "objet", label: "Objet du partenariat", type: "textarea" },
      { id: "asso_engage", label: "Engagements de l'association", type: "textarea" },
      { id: "partenaire_engage", label: "Engagements du partenaire", type: "textarea" },
    ],
    generer: (v) =>
      lignes(
        "Convention de partenariat",
        "",
        "Entre les soussignés :",
        `${val(v, "asso", "association")}, représentée par ${val(v, "president", "président")}, ci-après « l'association »,`,
        `et ${val(v, "partenaire", "partenaire")}, représenté par ${val(v, "representant", "représentant")}, ci-après « le partenaire ».`,
        "",
        "Article 1 - Objet",
        val(v, "objet", "objet"),
        "",
        "Article 2 - Engagements de l'association",
        val(v, "asso_engage", "engagements de l'association"),
        "",
        "Article 3 - Engagements du partenaire",
        val(v, "partenaire_engage", "engagements du partenaire"),
        "",
        "Article 4 - Durée",
        `La présente convention est conclue pour une durée de ${val(v, "duree", "durée")} à compter de sa signature. Elle peut être résiliée par l'une des parties avec un préavis écrit d'un mois.`,
        "",
        `Fait le ${dateLongue(v.date)}, en deux exemplaires.`,
        "",
        `Pour l'association : ${val(v, "president", "président")}`,
        `Pour le partenaire : ${val(v, "representant", "représentant")}`,
      ),
  },
  {
    id: "attestation-benevolat",
    titre: "Attestation de bénévolat",
    description: "Preuve d'engagement associatif d'un membre.",
    champs: [
      ASSO,
      PRESIDENT,
      { id: "benevole", label: "Nom du bénévole" },
      { id: "poste", label: "Poste ou mission", placeholder: "Trésorier, responsable événements…" },
      { id: "debut", label: "Début de l'engagement", type: "date" },
      { id: "fin", label: "Fin de l'engagement", type: "date" },
      { id: "missions", label: "Missions réalisées", type: "textarea" },
      LIEU,
      { id: "date", label: "Date de l'attestation", type: "date" },
    ],
    generer: (v) =>
      lignes(
        "Attestation de bénévolat",
        "",
        `Je soussigné(e) ${val(v, "president", "président")}, président(e) de ${val(v, "asso", "association")}, atteste que ${val(v, "benevole", "nom du bénévole")} a exercé bénévolement la mission de ${val(v, "poste", "poste")} au sein de l'association du ${dateLongue(v.debut)} au ${dateLongue(v.fin)}.`,
        "",
        "Missions réalisées :",
        val(v, "missions", "missions"),
        "",
        "Cette attestation est délivrée pour faire valoir ce que de droit.",
        "",
        `Fait à ${val(v, "lieu", "lieu")}, le ${dateLongue(v.date)}.`,
        val(v, "president", "président"),
        `Président(e) de ${val(v, "asso", "association")}`,
      ),
  },
  {
    id: "reglement-interieur",
    titre: "Règlement intérieur simplifié",
    description: "Règles de vie de l'association.",
    champs: [
      ASSO,
      PRESIDENT,
      { id: "cotisation", label: "Cotisation annuelle (€)", type: "number" },
      { id: "bureau", label: "Composition du bureau", placeholder: "Président, trésorier, secrétaire" },
      { id: "ag", label: "Fréquence de l'AG", placeholder: "une fois par an" },
      { id: "regles", label: "Règles particulières (une par ligne)", type: "textarea" },
      { id: "date", label: "Date d'adoption", type: "date" },
    ],
    generer: (v) => {
      const regles = (v.regles ?? "").split("\n").map((p) => p.trim()).filter(Boolean);
      return lignes(
        `Règlement intérieur de ${val(v, "asso", "association")}`,
        "",
        "Article 1 - Adhésion",
        `Est membre toute personne à jour de sa cotisation annuelle de ${val(v, "cotisation", "montant")} € et ayant accepté le présent règlement.`,
        "",
        "Article 2 - Bureau",
        `Le bureau est composé de : ${val(v, "bureau", "composition du bureau")}. Ses membres sont élus par l'assemblée générale.`,
        "",
        "Article 3 - Assemblée générale",
        `L'assemblée générale se réunit ${val(v, "ag", "fréquence")}. Chaque membre à jour de cotisation dispose d'une voix.`,
        "",
        "Article 4 - Règles de vie",
        ...(regles.length ? regles.map((r) => `- ${r}`) : ["- Respect mutuel entre tous les membres.", "- Utilisation responsable du matériel et des locaux."]),
        "",
        "Article 5 - Modification",
        "Le présent règlement peut être modifié par décision de l'assemblée générale.",
        "",
        `Adopté le ${dateLongue(v.date)}.`,
        val(v, "president", "président"),
        `Président(e) de ${val(v, "asso", "association")}`,
      );
    },
  },
];

export const modeleParId = (id: string) => MODELES.find((m) => m.id === id);
