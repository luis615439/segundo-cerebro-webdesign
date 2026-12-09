"use client";

import { useState, type ReactNode } from "react";
import type { ConceptNode, InterdisciplinaryEdge } from "@/types/knowledge";
import { RELATION_LABELS, formatNotebookOrigin, matchesQuery, normalize } from "@/lib/knowledge";
import { dataset, nodeById } from "@/lib/dataset";
import { PROMPTS } from "@/data/prompts";
import { promptForEdge } from "@/lib/promptMatch";
import { DomainBadge } from "@/components/DomainBadge";

// Texto normalizado precalculado una vez: cada tecla filtra por límite de palabra en memoria.
const NODE_INDEX: ReadonlyArray<[ConceptNode, string]> = dataset.nodes.map((n) => [
  n,
  normalize(
    [
      n.name,
      n.summary,
      n.coreMechanism,
      ...n.tags,
      ...n.sources.flatMap((s) => [s.title, s.author, formatNotebookOrigin(s.notebookOrigin)]),
    ].join(" "),
  ),
]);

const EDGE_INDEX: ReadonlyArray<[InterdisciplinaryEdge, string]> = dataset.edges.map((e) => {
  const src = nodeById.get(e.sourceConceptId);
  const tgt = nodeById.get(e.targetConceptId);
  return [
    e,
    normalize(
      [
        e.description,
        e.operationalApplication,
        src?.name,
        tgt?.name,
        ...(src?.sources.map((s) => s.author) ?? []),
        ...(tgt?.sources.map((s) => s.author) ?? []),
      ].join(" "),
    ),
  ];
});

const SUGGESTED_QUERIES: readonly string[] = ["tipografia", "Hick", "CTA", "accesibilidad", "rendimiento", "motion"];

function matchAll<T>(index: ReadonlyArray<[T, string]>, terms: string[]): T[] {
  return index.filter(([, text]) => matchesQuery(text, terms)).map(([item]) => item);
}

/** Resalta coincidencias sin sensibilidad a acentos ni mayúsculas respetando límites de palabra. */
function Highlight({ text, terms }: { text: string; terms: readonly string[] }): ReactNode {
  if (terms.length === 0) return text;
  const normalized = normalize(text);
  // Mapa de índice en `normalized` a índice en `text` original (1:1 tras quitar diacríticos).
  const normToOrig: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = normalize(text[i]);
    for (let k = 0; k < ch.length; k++) normToOrig.push(i);
  }
  const ranges: Array<[number, number]> = [];
  for (const term of terms) {
    if (!term) continue;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex =
      term.length <= 3
        ? new RegExp(`(^|[^a-z0-9])(${escaped})(?=[^a-z0-9]|$)`, "g")
        : new RegExp(`(^|[^a-z0-9])(${escaped})`, "g");
    let match: RegExpExecArray | null;
    while ((match = regex.exec(normalized)) !== null) {
      const startNorm = match.index + match[1].length;
      const endNorm = startNorm + match[2].length;
      const startOrig = normToOrig[startNorm];
      const endOrig = (normToOrig[endNorm - 1] ?? text.length - 1) + 1;
      if (startOrig !== undefined && endOrig > startOrig) {
        ranges.push([startOrig, endOrig]);
      }
    }
  }
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const r of ranges) {
    const prev = merged[merged.length - 1];
    if (prev && r[0] <= prev[1]) prev[1] = Math.max(prev[1], r[1]);
    else merged.push([...r]);
  }
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <mark key={`${start}-${end}`} className="rounded bg-yellow-300/25 px-0.5 text-yellow-200">
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

export interface KnowledgeSearchProps {
  onOpenConcept?: (conceptId: string) => void;
  onOpenPrompt?: (promptId: string) => void;
}

/** Búsqueda instantánea en cliente sobre conceptos, autores, fuentes y aplicaciones operativas. */
export function KnowledgeSearch({ onOpenConcept, onOpenPrompt }: KnowledgeSearchProps): ReactNode {
  const [query, setQuery] = useState<string>("");
  const terms: string[] = normalize(query).split(/\s+/).filter(Boolean);
  const nodes: ConceptNode[] = terms.length ? matchAll(NODE_INDEX, terms) : [];
  const edges: InterdisciplinaryEdge[] = terms.length ? matchAll(EDGE_INDEX, terms) : [];
  const hasResults = nodes.length > 0 || edges.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <label htmlFor="knowledge-search" className="sr-only">
          Buscar en el segundo cerebro
        </label>
        <div className="relative flex items-center">
          <input
            id="knowledge-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ej. precio, Kahneman, narrativa, cierre…"
            autoComplete="off"
            className="w-full rounded-xl border-2 border-gray-600 bg-black px-4 py-3 pr-24 text-lg text-white placeholder:text-gray-500 focus:border-yellow-300 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 rounded-md border border-gray-600 px-2.5 py-1 text-xs font-semibold text-gray-300 hover:border-yellow-300 hover:text-white"
            >
              Limpiar
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
          <span>Sugerencias:</span>
          {SUGGESTED_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuery(q)}
              className="rounded-full border border-gray-700 bg-black px-2.5 py-1 text-xs text-gray-200 hover:border-yellow-300 hover:text-yellow-300"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {terms.length > 0 ? (
        <p className="text-sm text-gray-400" aria-live="polite">
          {nodes.length} {nodes.length === 1 ? "concepto" : "conceptos"} · {edges.length}{" "}
          {edges.length === 1 ? "aplicación operativa" : "aplicaciones operativas"}
        </p>
      ) : (
        <p className="rounded-xl border-2 border-dashed border-gray-800 bg-black/40 p-6 text-sm text-gray-400">
          Busca por concepto, autor, etiqueta o aplicación operativa. Haz clic en cualquier resultado para abrir su ficha
          en el Explorador o saltar al Prompt correspondiente.
        </p>
      )}

      {terms.length > 0 && !hasResults ? (
        <div className="rounded-xl border-2 border-dashed border-gray-700 bg-black/50 p-6 text-sm text-gray-300">
          <p className="font-semibold text-white">No encontramos coincidencias para «{query.trim()}».</p>
          <p className="mt-1 text-gray-400">
            Prueba con un término más amplio, un autor (ej. Kahneman, Cialdini, Miller) o elige una sugerencia de arriba.
          </p>
        </div>
      ) : null}

      {hasResults ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section aria-label="Conceptos encontrados" className="flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wide text-gray-400">
              Conceptos ({nodes.length})
            </h3>
            {nodes.length === 0 ? (
              <p className="rounded-xl border border-gray-800 bg-black/40 p-4 text-sm text-gray-500">
                Sin conceptos directos para esta búsqueda.
              </p>
            ) : (
              nodes.map((n) => {
                const authors = [...new Set(n.sources.map((s) => s.author))];
                const notebooks = [...new Set(n.sources.map((s) => formatNotebookOrigin(s.notebookOrigin)))];
                return (
                  <article
                    key={n.id}
                    className="flex flex-col gap-2 rounded-xl border-2 border-gray-700 bg-black p-4 text-white transition-colors hover:border-yellow-300/70"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <DomainBadge domain={n.domain} />
                      {onOpenConcept ? (
                        <button
                          type="button"
                          onClick={() => onOpenConcept(n.id)}
                          className="text-xs font-semibold text-yellow-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-yellow-300"
                        >
                          Ver en Explorador →
                        </button>
                      ) : null}
                    </div>
                    <h4 className="font-bold">
                      {onOpenConcept ? (
                        <button
                          type="button"
                          onClick={() => onOpenConcept(n.id)}
                          className="text-left hover:text-yellow-300 focus-visible:outline-2 focus-visible:outline-yellow-300"
                        >
                          <Highlight text={n.name} terms={terms} />
                        </button>
                      ) : (
                        <Highlight text={n.name} terms={terms} />
                      )}
                    </h4>
                    <p className="text-sm text-gray-300">
                      <Highlight text={n.summary} terms={terms} />
                    </p>
                    <p className="text-xs text-gray-400">
                      <span className="font-semibold text-gray-300">Autor:</span>{" "}
                      <Highlight text={authors.join(" · ")} terms={terms} />
                    </p>
                    <p className="text-xs text-gray-500">
                      Fuente: <Highlight text={notebooks.join(" · ")} terms={terms} />
                    </p>
                    <p className="text-xs text-gray-400">
                      <Highlight text={n.tags.map((t) => `#${t}`).join(" ")} terms={terms} />
                    </p>
                  </article>
                );
              })
            )}
          </section>

          <section aria-label="Aplicaciones operativas encontradas" className="flex flex-col gap-3">
            <h3 className="text-sm font-bold uppercase tracking-wide text-gray-400">
              Aplicaciones operativas ({edges.length})
            </h3>
            {edges.length === 0 ? (
              <p className="rounded-xl border border-gray-800 bg-black/40 p-4 text-sm text-gray-500">
                Sin aplicaciones operativas directas para esta búsqueda.
              </p>
            ) : (
              edges.map((e) => {
                const src = nodeById.get(e.sourceConceptId);
                const tgt = nodeById.get(e.targetConceptId);
                const matchedPrompt = promptForEdge(e, PROMPTS, nodeById);
                return (
                  <article
                    key={e.id}
                    className="flex flex-col gap-2.5 rounded-xl border-2 border-yellow-300 bg-black p-4 text-white"
                  >
                    <p className="text-xs font-bold uppercase text-yellow-300">{RELATION_LABELS[e.relation]}</p>
                    <div className="flex flex-wrap items-center gap-1.5 text-sm text-gray-300">
                      {src && onOpenConcept ? (
                        <button
                          type="button"
                          onClick={() => onOpenConcept(src.id)}
                          className="underline decoration-gray-600 underline-offset-4 hover:text-yellow-300 hover:decoration-yellow-300"
                        >
                          <Highlight text={src.name} terms={terms} />
                        </button>
                      ) : (
                        <span>{src?.name}</span>
                      )}
                      <span aria-hidden="true" className="text-gray-500">
                        →
                      </span>
                      {tgt && onOpenConcept ? (
                        <button
                          type="button"
                          onClick={() => onOpenConcept(tgt.id)}
                          className="underline decoration-gray-600 underline-offset-4 hover:text-yellow-300 hover:decoration-yellow-300"
                        >
                          <Highlight text={tgt.name} terms={terms} />
                        </button>
                      ) : (
                        <span>{tgt?.name}</span>
                      )}
                    </div>
                    <p className="font-medium">
                      <Highlight text={e.operationalApplication} terms={terms} />
                    </p>
                    {onOpenPrompt ? (
                      <button
                        type="button"
                        onClick={() => onOpenPrompt(matchedPrompt.id)}
                        className="mt-1 self-start rounded-lg border border-gray-600 px-3 py-1.5 text-xs font-semibold text-yellow-300 hover:border-yellow-300 hover:bg-yellow-300 hover:text-black"
                      >
                        ⚡ Abrir prompt: {matchedPrompt.title} →
                      </button>
                    ) : null}
                  </article>
                );
              })
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
