// Compendio completo para NotebookLM: `npm run export:compendio` (Node 22.6+, sin dependencias extra).
// Escribe SEGUNDO_CEREBRO_COMPENDIO.md en la raíz del proyecto a partir de src/data/seed.json.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import type { ConceptNode, DomainCategory, InterdisciplinaryEdge, SourceRef } from "../src/types/knowledge.ts";
import { DOMAINS, DOMAIN_LABELS, edgeBlock, edgesBetween, parseDataset } from "../src/lib/knowledge.ts";

const OUTPUT = new URL("../SEGUNDO_CEREBRO_COMPENDIO.md", import.meta.url);
const ds = parseDataset(JSON.parse(readFileSync(new URL("../src/data/seed.json", import.meta.url), "utf8")));
const byId: ReadonlyMap<string, ConceptNode> = new Map(ds.nodes.map((n: ConceptNode): [string, ConceptNode] => [n.id, n]));

/** Fecha local como YYYY-MM-DD. */
function today(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

function sourceLine(s: SourceRef): string {
  return `  - ${s.title} — ${s.author} (${s.notebookOrigin}, relevancia ${s.relevanceScore}/5)`;
}

function nodeSection(n: ConceptNode): string {
  return [
    `#### ${n.name}`,
    `- **Resumen:** ${n.summary}`,
    `- **Mecanismo:** ${n.coreMechanism}`,
    `- **Etiquetas:** ${n.tags.map((t: string) => `#${t}`).join(" ")}`,
    `- **Fuentes formales:**`,
    ...n.sources.map(sourceLine),
  ].join("\n");
}

// Solo dominios con nodos, en el orden canónico de DOMAINS.
const present: DomainCategory[] = DOMAINS.filter((d: DomainCategory) => ds.nodes.some((n: ConceptNode) => n.domain === d));
const countOf = (d: DomainCategory): number => ds.nodes.filter((n: ConceptNode) => n.domain === d).length;

const domainIndex: string = present
  .map((d: DomainCategory) => {
    const nodes = ds.nodes.filter((n: ConceptNode) => n.domain === d);
    return [`### ${DOMAIN_LABELS[d]} (${plural(nodes.length, "concepto", "conceptos")})`, ...nodes.map(nodeSection)].join("\n\n");
  })
  .join("\n\n");

// Una sección por par de dominios (incluido el par de un dominio consigo mismo), sin importar la dirección de la arista.
let edgesWritten = 0;
const matrix: string = present
  .flatMap((a: DomainCategory, i: number) => present.slice(i).map((b: DomainCategory): [DomainCategory, DomainCategory] => [a, b]))
  .flatMap(([a, b]): string[] => {
    const edges: InterdisciplinaryEdge[] = edgesBetween(ds.edges, byId, a, b);
    if (edges.length === 0) return [];
    edgesWritten += edges.length;
    const title = a === b ? `${DOMAIN_LABELS[a]} (intradominio)` : `${DOMAIN_LABELS[a]} ↔ ${DOMAIN_LABELS[b]}`;
    const blocks = edges.map((e: InterdisciplinaryEdge): string => {
      const origin = byId.get(e.sourceConceptId);
      const target = byId.get(e.targetConceptId);
      assert.ok(origin && target, `la arista ${e.id} apunta a un nodo inexistente`);
      return edgeBlock(e, origin, target, 4);
    });
    return [`### ${title} — ${plural(edges.length, "cruce", "cruces")}\n\n${blocks.join("\n")}`];
  })
  .join("\n\n");

// Ningún nodo ni arista puede quedar fuera del documento.
assert.equal(edgesWritten, ds.edges.length, "todas las aristas deben aparecer en la matriz");

const doc =
  `# Segundo Cerebro Interdisciplinario — Compendio\n\n` +
  `- **Generado:** ${today()}\n` +
  `- **Versión del dataset:** ${ds.version} (actualizado ${ds.lastUpdated})\n` +
  `- **Total de nodos:** ${ds.nodes.length}\n` +
  `- **Total de aristas:** ${ds.edges.length}\n` +
  `- **Dominios (${present.length}):** ${present.map((d: DomainCategory) => `${DOMAIN_LABELS[d]} (${countOf(d)})`).join(", ")}\n\n---\n\n` +
  `## Índice por dominios\n\n${domainIndex}\n\n---\n\n` +
  `## Matriz operativa completa\n\n${matrix}\n`;

writeFileSync(OUTPUT, doc, "utf8");
console.log(`OK: ${ds.nodes.length} nodos y ${ds.edges.length} aristas en ${present.length} dominios -> SEGUNDO_CEREBRO_COMPENDIO.md (${doc.length} caracteres)`);
