/** Los 5 dominios canónicos de Diseño Web Moderno (fuente única; `DomainId` y `DomainCategory` son el mismo tipo). */
export const DOMAIN_IDS = [
  'arquitectura_informacion',
  'diseno_visual_ui',
  'ingenieria_frontend',
  'microinteracciones',
  'cro_conversion',
] as const;

export type DomainId = (typeof DOMAIN_IDS)[number];
export type DomainCategory = DomainId;

export type IntersectionType = 
  | 'fundamento_psicologico' // La psicología explica por qué funciona la técnica
  | 'mecanica_operativa'    // Cómo se implementa tácticamente en ventas o ads
  | 'advertencia_etica'     // Riesgo de manipulación, reactancia o sesgo adverso
  | 'amplificacion';        // Sinergia entre dos dominios (ej. Storytelling + Pitch)

export interface SourceRef {
  title: string;
  author: string;
  notebookOrigin: string; // Nombre del cuaderno NotebookLM de origen
  relevanceScore: number;  // 1 a 5
}

export interface ConceptNode {
  id: string;
  name: string;
  domain: DomainCategory;
  summary: string;
  coreMechanism: string;
  sources: SourceRef[];
  tags: string[];
}

export interface InterdisciplinaryEdge {
  id: string;
  sourceConceptId: string; // Ej: sesgo_anclaje (Psicología)
  targetConceptId: string; // Ej: estructura_precios (Ventas / Marketing)
  relation: IntersectionType;
  description: string;
  operationalApplication: string; // Cómo se ejecuta en la práctica
}

export interface KnowledgeGraphDataset {
  version: string;
  lastUpdated: string;
  nodes: ConceptNode[];
  edges: InterdisciplinaryEdge[];
}
