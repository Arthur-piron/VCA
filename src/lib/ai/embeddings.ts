const VOYAGE_URL = "https://api.voyageai.com/v1/embeddings";
export const EMBEDDING_MODEL = "voyage-3.5-lite";
export const EMBEDDING_DIMS = 1024;
const BATCH = 64;

async function voyage(input: string[], inputType: "document" | "query"): Promise<number[][]> {
  if (!process.env.VOYAGE_API_KEY) throw new Error("VOYAGE_API_KEY manquante");
  const requete = () =>
    fetch(VOYAGE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input,
        input_type: inputType,
        output_dimension: EMBEDDING_DIMS,
      }),
    });
  // Offre gratuite Voyage : 3 requêtes/min. Sur 429, on attend et on réessaie.
  let res = await requete();
  for (let essai = 0; res.status === 429 && essai < 2; essai++) {
    await new Promise((r) => setTimeout(r, 21_000));
    res = await requete();
  }
  if (!res.ok) throw new Error(`Voyage ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = (await res.json()) as { data: { index: number; embedding: number[] }[] };
  return json.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
}

/** Embeddings de chunks à indexer (par lots). */
export async function embedDocuments(texts: string[]): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    out.push(...(await voyage(texts.slice(i, i + BATCH), "document")));
  }
  return out;
}

/** Embedding d'une question. */
const cacheQuestions = new Map<string, number[]>();

export async function embedQuery(text: string): Promise<number[]> {
  const cle = text.trim().toLowerCase();
  const connu = cacheQuestions.get(cle);
  if (connu) return connu;
  const embedding = (await voyage([text], "query"))[0];
  if (cacheQuestions.size >= 200) cacheQuestions.delete(cacheQuestions.keys().next().value!);
  cacheQuestions.set(cle, embedding);
  return embedding;
}
