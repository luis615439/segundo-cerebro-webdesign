import seed from "@/data/seed.json";
import type { ConceptNode, KnowledgeGraphDataset } from "@/types/knowledge";
import { parseDataset } from "@/lib/knowledge";

/** Dataset local validado una sola vez al cargar el módulo. */
export const dataset: KnowledgeGraphDataset = parseDataset(seed);

export const nodeById: ReadonlyMap<string, ConceptNode> = new Map(
  dataset.nodes.map((n: ConceptNode): [string, ConceptNode] => [n.id, n]),
);
