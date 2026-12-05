// Quiz de prise de poste : validation pure de la réponse de l'IA, testée par quiz.test.mts.

export type FicheQuiz = { titre: string; contenu: string };

export type QuestionQuiz = {
  question: string;
  choix: string[];
  /** Position de la bonne réponse dans `choix`. */
  bonne: number;
  explication: string;
  /** Titre de la fiche d'où vient la question. */
  source: string;
};

export const NB_CHOIX = 4;

type Brut = { question?: unknown; choix?: unknown; bonne?: unknown; explication?: unknown; source?: unknown };

const texte = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Mélange de Fisher-Yates ; `hasard` renvoie un nombre dans [0, 1[. */
function melanger<T>(liste: T[], hasard: () => number): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Lit la réponse brute de l'IA : un tableau JSON de questions à 4 choix, `bonne` = position (0 à 3),
 * `source` = numéro (à partir de 1) de la fiche fournie. Les questions invalides sont écartées ;
 * les choix sont mélangés pour que la bonne réponse ne soit pas toujours à la même place.
 * Lève une erreur si aucune question n'est exploitable.
 */
export function lireQuiz(brut: string, fiches: FicheQuiz[], max = 5, hasard: () => number = Math.random): QuestionQuiz[] {
  const debut = brut.indexOf("[");
  const fin = brut.lastIndexOf("]");
  if (debut < 0 || fin <= debut) throw new Error("quiz : réponse illisible");
  let json: unknown;
  try {
    json = JSON.parse(brut.slice(debut, fin + 1));
  } catch {
    throw new Error("quiz : réponse illisible");
  }
  if (!Array.isArray(json)) throw new Error("quiz : réponse illisible");

  const questions: QuestionQuiz[] = [];
  for (const q of json as Brut[]) {
    if (!q || typeof q !== "object") continue;
    const question = texte(q.question, 300);
    const choix = Array.isArray(q.choix) ? q.choix.map((c) => texte(c, 200)) : [];
    const bonne = typeof q.bonne === "number" ? q.bonne : Number.NaN;
    if (!question || choix.length !== NB_CHOIX || choix.some((c) => !c) || new Set(choix).size !== NB_CHOIX) continue;
    if (!Number.isInteger(bonne) || bonne < 0 || bonne >= NB_CHOIX) continue;
    // Une seule fiche : la source est évidente. Sinon le numéro doit désigner une fiche fournie.
    const numero = typeof q.source === "number" ? q.source : fiches.length === 1 ? 1 : Number.NaN;
    const fiche = Number.isInteger(numero) ? fiches[numero - 1] : undefined;
    if (!fiche) continue;
    const ordre = melanger(choix.map((_, i) => i), hasard);
    questions.push({
      question,
      choix: ordre.map((i) => choix[i]),
      bonne: ordre.indexOf(bonne),
      explication: texte(q.explication, 400),
      source: fiche.titre,
    });
    if (questions.length >= max) break;
  }
  if (questions.length === 0) throw new Error("quiz : aucune question exploitable");
  return questions;
}
