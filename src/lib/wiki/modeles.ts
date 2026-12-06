/** Modèles de fiches de passation. Le contenu est du Markdown stocké tel quel (le wiki l'affiche en texte brut). */
export type CategorieWiki = "procedure" | "contact" | "partenaire" | "decision";

export type ModeleFiche = { cle: string; nom: string; categorie: CategorieWiki; titre: string; contenu: string };

export const CATEGORIES_WIKI: { cle: CategorieWiki; label: string }[] = [
  { cle: "procedure", label: "Procédure" },
  { cle: "contact", label: "Contact" },
  { cle: "partenaire", label: "Partenaire" },
  { cle: "decision", label: "Décision" },
];

export const MODELES_FICHES: ModeleFiche[] = [
  {
    cle: "poste",
    nom: "Fiche de poste",
    categorie: "contact",
    titre: "Fiche de poste : [nom du poste]",
    contenu: `# Fiche de poste : [nom du poste]

Personne actuelle : [prénom et nom] — mandat : [dates de début et de fin]

## Missions
- [Décris ta mission principale en une phrase.]
- [Ajoute les tâches que tu fais chaque semaine.]
- [Ajoute les tâches ponctuelles ou de fin d'année.]

## Contacts utiles
- [Nom — rôle — comment le joindre — pourquoi le contacter]

## Outils
- [Outil — à quoi il sert — qui en a l'accès (pas de mot de passe ici)]

## Pièges à éviter
- [Raconte une erreur que tu as faite ou vue, et comment l'éviter.]

## Conseils pour ton successeur
- [Dis ce que tu aurais aimé savoir en arrivant.]
`,
  },
  {
    cle: "evenement",
    nom: "Fiche événement récurrent",
    categorie: "procedure",
    titre: "Événement récurrent : [nom de l'événement]",
    contenu: `# Événement récurrent : [nom de l'événement]

Fréquence : [chaque année / chaque mois…] — période habituelle : [date]

## Checklist
- [ ] [Étape à faire 3 mois avant]
- [ ] [Étape à faire 1 mois avant]
- [ ] [Étape à faire la semaine avant]
- [ ] [Étape du jour J]
- [ ] [Étape d'après événement : remerciements, rangement, bilan]

## Budget type
- Dépenses : [poste — montant habituel]
- Recettes : [poste — montant habituel]
- Budget total de la dernière édition : [montant]

## Prestataires
- [Nom — ce qu'il fait — contact — tarif de la dernière fois]

## Retours d'expérience
- Ce qui a bien marché : [décris]
- Ce qui n'a pas marché : [décris]
- Ce que tu changerais la prochaine fois : [décris]
`,
  },
  {
    cle: "partenaire",
    nom: "Fiche partenaire",
    categorie: "partenaire",
    titre: "Partenaire : [nom du partenaire]",
    contenu: `# Partenaire : [nom du partenaire]

## Qui est-ce ?
[Présente le partenaire en une ou deux phrases.]

## Contact principal
- Nom et rôle : [prénom, nom, fonction]
- Email / téléphone : [coordonnées]

## Ce que vous faites ensemble
- [Décris le partenariat : aide financière, lieu, matériel, visibilité…]

## Conditions et engagements
- [Montant, durée, contreparties, date de renouvellement]

## Historique des échanges
- [Date — ce qui a été dit ou décidé]

## À faire pour garder la relation
- [Ce que tu dois envoyer ou faire, et quand]
`,
  },
  {
    cle: "acces",
    nom: "Fiche accès et outils",
    categorie: "procedure",
    titre: "Accès et outils : [nom de l'outil ou du service]",
    contenu: `# Accès et outils : [nom de l'outil ou du service]

> N'écris jamais de mot de passe ici. Utilise un gestionnaire de mots de passe partagé de l'asso (Bitwarden, par exemple) et indique seulement où trouver l'accès.

## À quoi sert l'outil ?
[Explique en une phrase.]

## Où le trouver
- Adresse : [lien]
- Compte utilisé : [adresse email ou identifiant, sans mot de passe]
- Accès dans le gestionnaire de mots de passe : [nom de l'entrée ou du coffre]

## Qui a accès
- [Prénom Nom — rôle — niveau d'accès]

## Abonnement et coût
- [Gratuit ou payant — montant — date de renouvellement — qui paie]

## Quand tu passes la main
- [Qui doit être ajouté, qui doit être retiré, quelles adresses changer]
`,
  },
  {
    cle: "decision",
    nom: "Fiche décision",
    categorie: "decision",
    titre: "Décision : [sujet de la décision]",
    contenu: `# Décision : [sujet de la décision]

Date : [jj/mm/aaaa] — décidée par : [bureau, assemblée générale, personne]

## Contexte
[Explique pourquoi la question s'est posée.]

## Options étudiées
1. [Option A — avantages et limites]
2. [Option B — avantages et limites]
3. [Option C — avantages et limites]

## Choix retenu
[Dis quelle option a été choisie.]

## Pourquoi ce choix
[Donne les raisons principales.]

## Conséquences et suites
- [Ce qui change, qui s'en occupe, quand revoir la décision]
`,
  },
  {
    cle: "procedure",
    nom: "Fiche procédure",
    categorie: "procedure",
    titre: "Procédure : [ce qu'on veut faire]",
    contenu: `# Procédure : [ce qu'on veut faire]

Quand l'utiliser : [décris la situation]
Qui s'en occupe : [rôle ou personne]

## Avant de commencer
- [Ce qu'il te faut : documents, accès, budget]

## Étapes
1. [Première étape]
2. [Deuxième étape]
3. [Troisième étape]

## Combien de temps ça prend
[Durée et délais à respecter]

## Erreurs fréquentes
- [Ce qui bloque souvent et comment le régler]

## Qui contacter en cas de souci
- [Nom — rôle — contact]
`,
  },
];
