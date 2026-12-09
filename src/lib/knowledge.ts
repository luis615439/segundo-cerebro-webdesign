import type {
  ConceptNode,
  DomainCategory,
  InterdisciplinaryEdge,
  IntersectionType,
  KnowledgeGraphDataset,
  SourceRef,
} from "../types/knowledge";

export const DOMAIN_LABELS: Record<DomainCategory, string> = {
  arquitectura_informacion: "Arquitectura de Información",
  diseno_visual_ui: "Diseño Visual & UI",
  ingenieria_frontend: "Ingeniería Frontend",
  microinteracciones: "Microinteracciones & Motion",
  cro_conversion: "CRO & Conversión",
};

export const RELATION_LABELS: Record<IntersectionType, string> = {
  fundamento_psicologico: "Fundamento psicológico",
  mecanica_operativa: "Mecánica operativa",
  advertencia_etica: "Advertencia ética",
  amplificacion: "Amplificación",
};

export const DOMAINS = Object.keys(DOMAIN_LABELS) as DomainCategory[];
export const RELATIONS = Object.keys(RELATION_LABELS) as IntersectionType[];

/** Clases completas (Tailwind no detecta clases armadas por concatenación). */
export const DOMAIN_STYLES: Record<DomainCategory, { badge: string; fill: string }> = {
  arquitectura_informacion: { badge: "bg-sky-300 text-black", fill: "#7dd3fc" },
  diseno_visual_ui: { badge: "bg-pink-400 text-black", fill: "#f472b6" },
  ingenieria_frontend: { badge: "bg-emerald-300 text-black", fill: "#6ee7b7" },
  microinteracciones: { badge: "bg-violet-300 text-black", fill: "#c4b5fd" },
  cro_conversion: { badge: "bg-amber-300 text-black", fill: "#fcd34d" },
};

export const RELATION_STYLES: Record<IntersectionType, string> = {
  fundamento_psicologico: "border-sky-300 text-sky-200",
  mecanica_operativa: "border-amber-300 text-amber-200",
  advertencia_etica: "border-red-400 text-red-300",
  amplificacion: "border-emerald-300 text-emerald-200",
};

function fail(msg: string): never {
  throw new Error(`seed.json inválido: ${msg}`);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function str(o: Record<string, unknown>, k: string, ctx: string): string {
  const v = o[k];
  if (typeof v !== "string") fail(`${ctx}.${k} debe ser texto`);
  return v;
}

/** Valida el JSON contra el contrato de tipos y que cada arista apunte a nodos existentes. */
export function parseDataset(raw: unknown): KnowledgeGraphDataset {
  if (!isRecord(raw) || !Array.isArray(raw.nodes) || !Array.isArray(raw.edges)) fail("faltan nodes/edges");

  const nodes: ConceptNode[] = raw.nodes.map((n: unknown, i: number): ConceptNode => {
    const ctx = `nodes[${i}]`;
    if (!isRecord(n) || !Array.isArray(n.sources) || !Array.isArray(n.tags)) fail(`${ctx} incompleto`);
    const domain = str(n, "domain", ctx);
    if (!(domain in DOMAIN_LABELS)) fail(`${ctx}.domain desconocido: ${domain}`);
    return {
      id: str(n, "id", ctx),
      name: str(n, "name", ctx),
      domain: domain as DomainCategory,
      summary: str(n, "summary", ctx),
      coreMechanism: str(n, "coreMechanism", ctx),
      tags: n.tags.map((t: unknown): string => (typeof t === "string" ? t : fail(`${ctx}.tags`))),
      sources: n.sources.map((s: unknown, j: number) => {
        const sctx = `${ctx}.sources[${j}]`;
        if (!isRecord(s) || typeof s.relevanceScore !== "number") fail(`${sctx} incompleto`);
        return {
          title: str(s, "title", sctx),
          author: str(s, "author", sctx),
          notebookOrigin: str(s, "notebookOrigin", sctx),
          relevanceScore: s.relevanceScore,
        };
      }),
    };
  });

  const ids = new Set(nodes.map((n: ConceptNode): string => n.id));
  if (ids.size !== nodes.length) fail("hay ids de nodo repetidos");

  const edges: InterdisciplinaryEdge[] = raw.edges.map((e: unknown, i: number): InterdisciplinaryEdge => {
    const ctx = `edges[${i}]`;
    if (!isRecord(e)) fail(`${ctx} incompleto`);
    const relation = str(e, "relation", ctx);
    if (!(relation in RELATION_LABELS)) fail(`${ctx}.relation desconocida: ${relation}`);
    const sourceConceptId = str(e, "sourceConceptId", ctx);
    const targetConceptId = str(e, "targetConceptId", ctx);
    if (!ids.has(sourceConceptId) || !ids.has(targetConceptId)) fail(`${ctx} apunta a un nodo inexistente`);
    return {
      id: str(e, "id", ctx),
      sourceConceptId,
      targetConceptId,
      relation: relation as IntersectionType,
      description: str(e, "description", ctx),
      operationalApplication: str(e, "operationalApplication", ctx),
    };
  });

  return { version: str(raw, "version", "raíz"), lastUpdated: str(raw, "lastUpdated", "raíz"), nodes, edges };
}

/** Aristas cuyo par de dominios es {a, b}, en cualquier dirección. */
export function edgesBetween(
  edges: readonly InterdisciplinaryEdge[],
  nodeById: ReadonlyMap<string, ConceptNode>,
  a: DomainCategory,
  b: DomainCategory,
): InterdisciplinaryEdge[] {
  return edges.filter((e: InterdisciplinaryEdge): boolean => {
    const s = nodeById.get(e.sourceConceptId)?.domain;
    const t = nodeById.get(e.targetConceptId)?.domain;
    return (s === a && t === b) || (s === b && t === a);
  });
}

/** Total global de cruces en los que participa cada dominio (cuenta cada arista una vez por dominio). */
export function domainEdgeCounts(
  edges: readonly InterdisciplinaryEdge[],
  nodeById: ReadonlyMap<string, ConceptNode>,
): Record<DomainCategory, number> {
  const counts = Object.fromEntries(DOMAINS.map((d) => [d, 0])) as Record<DomainCategory, number>;
  for (const e of edges) {
    const s = nodeById.get(e.sourceConceptId)?.domain;
    const t = nodeById.get(e.targetConceptId)?.domain;
    if (s) counts[s] += 1;
    if (t && t !== s) counts[t] += 1;
  }
  return counts;
}

/** Conteo de cruces por `IntersectionType` para un subconjunto de aristas. */
export function relationCounts(edges: readonly InterdisciplinaryEdge[]): Record<IntersectionType, number> {
  const counts = Object.fromEntries(RELATIONS.map((r) => [r, 0])) as Record<IntersectionType, number>;
  for (const e of edges) {
    counts[e.relation] += 1;
  }
  return counts;
}

/** Minúsculas y sin acentos, para buscar "psicologia" y encontrar "Psicología". */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

const REGEX_META = /[.*+?^${}()|[\]\\]/g;

/**
 * Coincidencia por límite de palabra sobre texto ya normalizado.
 * Términos cortos (<= 3 caracteres, ej. "ia") exigen palabra completa para evitar falsos positivos
 * ("diferenciación", "referencia"); términos más largos coinciden por inicio de palabra ("precio" → "precios").
 */
export function matchesQuery(normalizedText: string, normalizedTerms: readonly string[]): boolean {
  if (normalizedTerms.length === 0) return false;
  return normalizedTerms.every((term) => {
    const escaped = term.replace(REGEX_META, "\\$&");
    const pattern =
      term.length <= 3
        ? new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`)
        : new RegExp(`(?:^|[^a-z0-9])${escaped}`);
    return pattern.test(normalizedText);
  });
}

const NOTEBOOK_OVERRIDES: Readonly<Record<string, string>> = {
  N3_02_Growth_Marketing_y_Ads_Digitales: "Growth Marketing y Ads Digitales",
  N3_03_Storytelling_Copywriting_y_Oratoria: "Storytelling, Copywriting y Oratoria",
  N3_04_Ventas_y_Negociacion: "Ventas y Negociación",
  N3_05_Estrategia_y_Modelos_de_Negocio: "Estrategia y Modelos de Negocio",
  N3_10_Psicologia_Cognitiva_y_Conductual: "Psicología Cognitiva y Conductual",
};

/** Formatea un identificador interno de cuaderno (ej. `N3_10_Psicologia_..._Vol_11`) a etiqueta legible. */
export function formatNotebookOrigin(origin: string): string {
  const volMatch = origin.match(/^(.*)_Vol_(\d+)$/i);
  const baseKey = volMatch ? volMatch[1] : origin;
  const volLabel = volMatch ? ` · Vol. ${Number(volMatch[2])}` : "";
  if (baseKey in NOTEBOOK_OVERRIDES) {
    return `${NOTEBOOK_OVERRIDES[baseKey]}${volLabel}`;
  }
  const cleaned = baseKey.replace(/^N\d+_\d+_/, "").replace(/_/g, " ").trim();
  return `${cleaned || origin}${volLabel}`;
}

/** Fuentes de ambos conceptos del cruce, sin repetir título: «Título — Autor». */
function sourcesLine(origin: ConceptNode, target: ConceptNode): string {
  const unique = new Map<string, SourceRef>([...origin.sources, ...target.sources].map((s: SourceRef) => [s.title, s]));
  return [...unique.values()].map((s: SourceRef): string => `${s.title} — ${s.author}`).join("; ");
}

/** Bloque Markdown de un cruce: origen → destino, relación, mecanismo, aplicación y fuentes. `level` = nivel del título. */
export function edgeBlock(e: InterdisciplinaryEdge, origin: ConceptNode, target: ConceptNode, level: number = 3): string {
  return (
    `${"#".repeat(level)} ${origin.name} → ${target.name}\n` +
    `- **Relación:** ${RELATION_LABELS[e.relation]}\n` +
    `- **Mecanismo:** ${e.description}\n` +
    `- **Aplicación Operativa:**\n  > ${e.operationalApplication}\n` +
    `- **Fuentes de Respaldo:** ${sourcesLine(origin, target)}\n\n---\n`
  );
}

/** Síntesis en Markdown de los cruces entre dos dominios. `date` llega ya formateada (YYYY-MM-DD). */
export function buildSynthesis(
  a: DomainCategory,
  b: DomainCategory,
  edges: readonly InterdisciplinaryEdge[],
  nodeById: ReadonlyMap<string, ConceptNode>,
  date: string,
): string {
  const blocks: string[] = edges.flatMap((e: InterdisciplinaryEdge): string[] => {
    const origin = nodeById.get(e.sourceConceptId);
    const target = nodeById.get(e.targetConceptId);
    return origin && target ? [edgeBlock(e, origin, target)] : [];
  });
  // Los dos espacios finales fuerzan salto de línea en el Markdown renderizado.
  return (
    `# Síntesis Operativa Interdisciplinaria\n` +
    `**Cruce:** ${DOMAIN_LABELS[a]} ↔ ${DOMAIN_LABELS[b]}  \n` +
    `**Fecha:** ${date}  \n` +
    `**Total de Cruces:** ${blocks.length}\n\n---\n\n${blocks.join("\n")}`
  );
}
