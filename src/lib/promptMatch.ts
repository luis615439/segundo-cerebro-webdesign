import type { ConceptNode, InterdisciplinaryEdge } from "../types/knowledge";
import type { PromptTemplate } from "../data/prompts";

/**
 * Prompt que mejor corresponde a un cruce: 2 puntos por cada extremo citado en `basedOn`,
 * 1 por cada extremo cuyo dominio aparece en los conceptos del prompt. Empate → el primero.
 */
export function promptForEdge(
  edge: InterdisciplinaryEdge,
  prompts: readonly PromptTemplate[],
  nodeById: ReadonlyMap<string, ConceptNode>,
): PromptTemplate {
  const ends: string[] = [edge.sourceConceptId, edge.targetConceptId];
  let best = prompts[0];
  let bestScore = -1;
  for (const p of prompts) {
    const domains = new Set(p.basedOn.map((id: string) => nodeById.get(id)?.domain));
    const score = ends.reduce(
      (sum: number, id: string) => sum + (p.basedOn.includes(id) ? 2 : 0) + (domains.has(nodeById.get(id)?.domain) ? 1 : 0),
      0,
    );
    if (score > bestScore) {
      best = p;
      bestScore = score;
    }
  }
  return best;
}
