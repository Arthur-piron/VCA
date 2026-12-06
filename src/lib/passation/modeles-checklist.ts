/** Modèles de checklist de passation par poste. `jours` = échéance relative à la date de création. */
export type EtapeModele = { titre: string; jours: number };
export type ModelePoste = { label: string; etapes: EtapeModele[] };

const COMMUN: EtapeModele[] = [
  { titre: "Passation : récupérer les accès aux comptes et outils", jours: 3 },
  { titre: "Passation : transmettre les contacts clés", jours: 7 },
  { titre: "Passation : te présenter au bureau et aux partenaires", jours: 10 },
  { titre: "Passation : lire les documents clés (statuts, bilans)", jours: 14 },
  { titre: "Passation : lister les obligations à venir", jours: 14 },
];

export const MODELES_CHECKLIST: Record<string, ModelePoste> = {
  president: {
    label: "Président",
    etapes: [
      { titre: "Passation : rencontrer le sortant et faire le point", jours: 3 },
      { titre: "Passation : récupérer les accès (compte asso, mails, réseaux)", jours: 3 },
      { titre: "Passation : lire les statuts et le règlement intérieur", jours: 7 },
      { titre: "Passation : lire le dernier bilan moral", jours: 7 },
      { titre: "Passation : récupérer les contacts institutionnels", jours: 7 },
      { titre: "Passation : te présenter à l'administration et aux partenaires", jours: 14 },
      { titre: "Passation : vérifier les signatures et délégations", jours: 14 },
      { titre: "Passation : lister les obligations et échéances à venir", jours: 14 },
      { titre: "Passation : réunir le bureau et répartir les rôles", jours: 21 },
      { titre: "Passation : fixer les priorités du mandat", jours: 30 },
    ],
  },
  tresorier: {
    label: "Trésorier",
    etapes: [
      { titre: "Passation : obtenir la signature bancaire et les accès banque", jours: 3 },
      { titre: "Passation : récupérer le budget en cours", jours: 5 },
      { titre: "Passation : récupérer les justificatifs et la comptabilité", jours: 7 },
      { titre: "Passation : lister les factures et remboursements en attente", jours: 7 },
      { titre: "Passation : vérifier les subventions demandées et leurs échéances", jours: 10 },
      { titre: "Passation : transmettre les contacts (banque, comptable, financeurs)", jours: 10 },
      { titre: "Passation : te présenter au bureau", jours: 10 },
      { titre: "Passation : relire les procédures de dépense", jours: 14 },
      { titre: "Passation : lister les obligations fiscales et comptables à venir", jours: 14 },
      { titre: "Passation : préparer le prochain bilan financier", jours: 30 },
    ],
  },
  secretaire: {
    label: "Secrétaire",
    etapes: [
      { titre: "Passation : récupérer les accès (mails, calendrier, cloud)", jours: 3 },
      { titre: "Passation : récupérer les comptes rendus et la liste des membres", jours: 5 },
      { titre: "Passation : transmettre les contacts clés", jours: 7 },
      { titre: "Passation : te présenter au bureau", jours: 10 },
      { titre: "Passation : archiver les documents clés dans le cloud", jours: 10 },
      { titre: "Passation : vérifier la déclaration en préfecture", jours: 14 },
      { titre: "Passation : lire les statuts et le règlement intérieur", jours: 14 },
      { titre: "Passation : planifier la prochaine assemblée générale", jours: 21 },
      { titre: "Passation : lister les obligations administratives à venir", jours: 21 },
    ],
  },
  respo_event: {
    label: "Responsable événements",
    etapes: [
      { titre: "Passation : récupérer les accès (réservations, billetterie)", jours: 3 },
      { titre: "Passation : récupérer le calendrier des événements à venir", jours: 5 },
      { titre: "Passation : transmettre les contacts (salles, traiteurs, prestataires)", jours: 7 },
      { titre: "Passation : reprendre les réservations et autorisations", jours: 7 },
      { titre: "Passation : récupérer les bilans des derniers événements", jours: 10 },
      { titre: "Passation : te présenter au bureau", jours: 10 },
      { titre: "Passation : récupérer les contrats et assurances", jours: 14 },
      { titre: "Passation : lister les obligations à venir (déclarations, sécurité)", jours: 14 },
      { titre: "Passation : planifier le prochain événement", jours: 30 },
    ],
  },
  communication: {
    label: "Communication",
    etapes: [
      { titre: "Passation : récupérer les accès (réseaux sociaux, site, mails)", jours: 3 },
      { titre: "Passation : récupérer la charte graphique et les fichiers sources", jours: 5 },
      { titre: "Passation : transmettre les contacts (presse, partenaires, imprimeur)", jours: 7 },
      { titre: "Passation : récupérer le planning de publication", jours: 7 },
      { titre: "Passation : te présenter au bureau", jours: 10 },
      { titre: "Passation : lire les statistiques et bilans des derniers mois", jours: 14 },
      { titre: "Passation : vérifier les abonnements et noms de domaine", jours: 14 },
      { titre: "Passation : lister les communications obligatoires à venir", jours: 21 },
    ],
  },
  generique: { label: "Autre poste", etapes: [...COMMUN, { titre: "Passation : faire le point avec le sortant", jours: 5 }, { titre: "Passation : récupérer les dossiers en cours", jours: 7 }, { titre: "Passation : relire les statuts de l'asso", jours: 14 }, { titre: "Passation : fixer tes priorités avec le bureau", jours: 30 }] },
};
