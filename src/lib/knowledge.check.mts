// Autoverificación: `npm run check:data` (Node 22.6+). Valida seed.json, los 5 dominios canónicos, el filtro de la matriz
// y renderiza en el servidor (SSR estático) MatrixView, PromptLibrary y CopyButton.
import { readFileSync } from "node:fs";
import { register } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import { DOMAIN_IDS, type ConceptNode } from "../types/knowledge.ts";
import { PROMPTS, interpolatePrompt, interpolatePromptSegments, resolveVars } from "../data/prompts.ts";
import { promptForEdge } from "./promptMatch.ts";
import {
  DOMAINS,
  DOMAIN_LABELS,
  DOMAIN_STYLES,
  buildSynthesis,
  domainEdgeCounts,
  edgesBetween,
  formatNotebookOrigin,
  matchesQuery,
  normalize,
  parseDataset,
  relationCounts,
} from "./knowledge.ts";
import { parseHash } from "../hooks/useHashTab.ts";

const ds = parseDataset(JSON.parse(readFileSync(new URL("../data/seed.json", import.meta.url), "utf8")));
const byId = new Map(ds.nodes.map((n: ConceptNode): [string, ConceptNode] => [n.id, n]));

// Los 5 dominios canónicos de Diseño Web Moderno: una sola fuente (DOMAIN_IDS) y todo lo demás coincide con ella.
const CANONICAL = ["arquitectura_informacion", "diseno_visual_ui", "ingenieria_frontend", "microinteracciones", "cro_conversion"];
assert.deepEqual([...DOMAIN_IDS], CANONICAL, "DOMAIN_IDS debe ser exactamente los 5 dominios canónicos");
assert.deepEqual([...DOMAINS], CANONICAL, "DOMAIN_LABELS debe cubrir los 5 dominios canónicos y ninguno más");
assert.deepEqual(Object.keys(DOMAIN_STYLES), CANONICAL, "DOMAIN_STYLES debe cubrir los 5 dominios canónicos");
assert.deepEqual(
  Object.values(DOMAIN_LABELS),
  ["Arquitectura de Información", "Diseño Visual & UI", "Ingeniería Frontend", "Microinteracciones & Motion", "CRO & Conversión"],
);
for (const n of ds.nodes) assert.ok(DOMAIN_IDS.includes(n.domain), `nodo ${n.id}: dominio fuera de los 5 canónicos (${n.domain})`);
for (const d of DOMAIN_IDS) assert.ok(ds.nodes.some((n) => n.domain === d), `el dominio ${d} no tiene ningún concepto`);

assert.deepEqual(
  edgesBetween(ds.edges, byId, "diseno_visual_ui", "cro_conversion"),
  edgesBetween(ds.edges, byId, "cro_conversion", "diseno_visual_ui"),
  "la matriz debe ser bidireccional",
);
assert.equal(normalize("Psicología"), "psicologia");
assert.equal(matchesQuery(normalize("Diferenciación y referencia"), ["ia"]), false, "términos cortos no deben coincidir dentro de otra palabra");
assert.equal(matchesQuery(normalize("Agente de IA para WhatsApp"), ["ia"]), true, "términos cortos sí coinciden como palabra completa");
assert.equal(matchesQuery(normalize("Precios y anclaje"), ["precio"]), true, "términos largos coinciden por inicio de palabra");
assert.equal(
  formatNotebookOrigin("N3_10_Psicologia_Cognitiva_y_Conductual_Vol_11"),
  "Psicología Cognitiva y Conductual · Vol. 11",
);
assert.equal(
  formatNotebookOrigin("N3_04_Ventas_y_Negociacion"),
  "Ventas y Negociación",
);
for (const n of ds.nodes) assert.ok(Array.isArray(n.sources), `nodo ${n.id}: sources debe ser un arreglo (puede ir vacío)`);
assert.deepEqual(parseHash("#explorador"), { tab: "explorador", conceptId: null, promptElementId: null });
assert.deepEqual(parseHash("#prompts"), { tab: "prompts", conceptId: null, promptElementId: null });
assert.deepEqual(parseHash("#busqueda"), { tab: "busqueda", conceptId: null, promptElementId: null });
assert.deepEqual(parseHash("#prompt-pantalla-conversion-sin-friccion"), { tab: "prompts", conceptId: null, promptElementId: "prompt-pantalla-conversion-sin-friccion" });
assert.deepEqual(parseHash("#concepto-c_ley_de_hick"), { tab: "explorador", conceptId: "c_ley_de_hick", promptElementId: null });
assert.deepEqual(parseHash("#desconocido"), { tab: "matriz", conceptId: null, promptElementId: null });
assert.throws(() => parseDataset({ ...ds, edges: [{ ...ds.edges[0], targetConceptId: "no_existe" }] }));
assert.throws(() => parseDataset({ ...ds, nodes: [{ ...ds.nodes[0], domain: "otro" }] }));

const cross = edgesBetween(ds.edges, byId, "diseno_visual_ui", "cro_conversion");
const gCounts = domainEdgeCounts(ds.edges, byId);
assert.ok(gCounts.diseno_visual_ui > 0 && gCounts.cro_conversion > 0, "el conteo global por dominio debe ser positivo");
const rCounts = relationCounts(cross);
assert.equal(
  Object.values(rCounts).reduce((acc, n) => acc + n, 0),
  cross.length,
  "la suma de conteos por tipo de relación debe igualar el total de cruces del par",
);
const md = buildSynthesis("diseno_visual_ui", "cro_conversion", cross, byId, "2026-12-08");
assert.ok(cross.length > 0, "el par de prueba debe tener cruces");
assert.ok(md.includes("**Cruce:** Diseño Visual & UI ↔ CRO & Conversión"));
assert.ok(md.includes(`**Total de Cruces:** ${cross.length}`));
assert.equal(md.split("\n### ").length - 1, cross.length, "un bloque por cruce");
assert.ok(md.includes("- **Fuentes de Respaldo:** ") && md.includes("\n  > "));
assert.ok(buildSynthesis("microinteracciones", "microinteracciones", [], byId, "2026-12-08").includes("**Total de Cruces:** 0"));

for (const p of PROMPTS) for (const id of p.basedOn) assert.ok(byId.has(id), `prompt ${p.id}: concepto inexistente ${id}`);

// Prompts: variables [Tipo de Proyecto] / [Stack Técnico] / [Objetivo Principal] inyectadas; vacíos con [corchete].
const filled = resolveVars({ proyecto: " Landing de clínica dental ", stack: "Next.js + Tailwind", objetivo: "Agendar citas" });
for (const p of PROMPTS) {
  const text = p.build(filled);
  assert.ok(text.includes("Landing de clínica dental") && text.includes("Next.js + Tailwind") && text.includes("Agendar citas"), `${p.id}: faltan variables`);
  assert.ok(!/\[(Tipo de Proyecto|Stack Técnico|Objetivo Principal)\]/.test(text), `${p.id}: variable sin inyectar`);
}
const emptyText = PROMPTS[0].build(resolveVars({ proyecto: "", stack: "", objetivo: "" }));
assert.ok(emptyText.includes("[Tipo de Proyecto]") && emptyText.includes("[Stack Técnico]") && emptyText.includes("[Objetivo Principal]"));
const sampleVars = { proyecto: "Landing de clínica", stack: "Next.js", objetivo: "Agendar citas" };
assert.equal(
  interpolatePrompt("Para [Tipo de Proyecto] en [Stack Técnico]: [Objetivo Principal]", sampleVars),
  "Para Landing de clínica en Next.js: Agendar citas",
  "interpolatePrompt debe sustituir los tres placeholders",
);
assert.equal(
  interpolatePrompt("Para [Proyecto]: [Stack] / [Objetivo]", { proyecto: "", stack: "", objetivo: "" }),
  "Para [Proyecto]: [Stack] / [Objetivo]",
  "interpolatePrompt debe conservar placeholders cuando los campos están vacíos",
);
const segs = interpolatePromptSegments("Proyecto: [Tipo de Proyecto]", sampleVars);
assert.ok(segs.some((s) => s.substituted && s.text === "Landing de clínica"), "los segmentos sustituidos deben marcarse para resaltado");
assert.equal(PROMPTS.length, 6, "deben existir las 3 plantillas de diseño web/UI");
for (const e of ds.edges) assert.ok(PROMPTS.includes(promptForEdge(e, PROMPTS, byId)), `cruce ${e.id} sin prompt`);
const hickEdge = ds.edges.find((e) => e.id === "edge_hick_a_anclaje");
assert.ok(hickEdge && promptForEdge(hickEdge, PROMPTS, byId).id === "pantalla-conversion-sin-friccion", "cruce Hick→CTA → prompt de conversión");

// Directivas obligatorias en cada prompt (autónomos: deben decirlo explícitamente).
const REQUIRED: Record<string, readonly string[]> = {
  "fabrica-web-golden-starter": ["ROL:", "INFRAESTRUCTURA BASE", "ENTREGABLES", "RESTRICCIONES"],
  "landing-7-bloques-cro": ["ROL:", "TAREA", "FORMATO DE SALIDA", "RESTRICCIONES"],
  "asistente-ia-guardrails-handoff": ["ROL:", "TAREA", "FORMATO DE SALIDA", "RESTRICCIONES"],
  "sistema-tipografico-espaciado": ["ESCALA TIPOGRÁFICA MODULAR", "1.25", "RETÍCULA DE ESPACIADO 4/8pt", "TOKENS EN CÓDIGO", "CHECKLIST"],
  "pantalla-conversion-sin-friccion": ["AUDITORÍA DE DECISIÓN", "ACCIÓN PRINCIPAL", "PRUEBA SOCIAL CONTEXTUAL", "REVELACIÓN PROGRESIVA", "HIPÓTESIS DE PRUEBA A/B"],
  "microinteracciones-rendimiento": ["ESTADO OPTIMISTA", "MOVIMIENTO", "PRESUPUESTO DE RENDIMIENTO", "prefers-reduced-motion", "MEDICIÓN"],
};
for (const p of PROMPTS) for (const k of REQUIRED[p.id] ?? []) assert.ok(p.build(filled).includes(k), `${p.id}: falta la directiva "${k}"`);
assert.deepEqual(Object.keys(REQUIRED).sort(), PROMPTS.map((p) => p.id).sort(), "cada prompt tiene sus directivas declaradas");

// SSR estático: los componentes se renderizan en el servidor con los datos reales (sin navegador).
register("../../scripts/ssr-hooks.mjs", import.meta.url);
const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const { MatrixView } = await import("../components/MatrixView.tsx");
const { PromptLibrary } = await import("../components/PromptLibrary.tsx");
const { CopyButton } = await import("../components/CopyButton.tsx");

const matrixHtml = renderToStaticMarkup(createElement(MatrixView));
for (const label of Object.values(DOMAIN_LABELS)) assert.ok(matrixHtml.includes(esc(label)), `MatrixView: falta el dominio «${label}»`);
for (const e of cross) {
  for (const id of [e.sourceConceptId, e.targetConceptId]) {
    assert.ok(matrixHtml.includes(esc(byId.get(id)?.name ?? "?")), `MatrixView: falta el concepto ${id}`);
  }
  assert.ok(matrixHtml.includes(esc(e.description)), `MatrixView: falta la descripción de ${e.id}`);
}
assert.equal(matrixHtml.split("Generar Prompt de este cruce").length - 1, cross.length, "MatrixView: un acceso a prompt por cruce");

const libraryHtml = renderToStaticMarkup(createElement(PromptLibrary));
for (const label of ["Tipo de Proyecto", "Stack Técnico", "Objetivo Principal"]) assert.ok(libraryHtml.includes(label), `PromptLibrary: falta el campo ${label}`);
for (const p of PROMPTS) {
  assert.ok(libraryHtml.includes(`id="prompt-${p.id}"`) && libraryHtml.includes(esc(p.title)), `PromptLibrary: falta la tarjeta ${p.id}`);
}
assert.ok(libraryHtml.includes("[Tipo de Proyecto]"), "PromptLibrary: con campos vacíos deben verse los [corchetes]");
assert.equal(libraryHtml.split("⎘ Copiar Prompt").length - 1, PROMPTS.length, "PromptLibrary: un botón de copiar por prompt");

assert.ok(renderToStaticMarkup(createElement(CopyButton, { text: "x" })).includes("⎘ Copiar Prompt"), "CopyButton: etiqueta de reposo");

console.log(`OK: ${ds.nodes.length} nodos, ${ds.edges.length} aristas válidas.`);
