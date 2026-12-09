"use client";

import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import type { DomainCategory, InterdisciplinaryEdge, IntersectionType } from "@/types/knowledge";
import {
  DOMAINS,
  DOMAIN_LABELS,
  DOMAIN_STYLES,
  RELATIONS,
  RELATION_LABELS,
  RELATION_STYLES,
  buildSynthesis,
  domainEdgeCounts,
  edgesBetween,
  relationCounts,
} from "@/lib/knowledge";
import { dataset, nodeById } from "@/lib/dataset";
import { DomainBadge } from "@/components/DomainBadge";
import { Tip } from "@/components/Tip";
import { PROMPTS } from "@/data/prompts";
import { promptForEdge } from "@/lib/promptMatch";

type RelationFilter = "TODOS" | IntersectionType;

const GLOBAL_DOMAIN_COUNTS: Readonly<Record<DomainCategory, number>> = domainEdgeCounts(dataset.edges, nodeById);

/** Fecha local como YYYY-MM-DD. */
function todayISO(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Descarga `text` como archivo en el navegador, sin pasar por el servidor. */
function downloadText(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** Salta con suavidad (CSS scroll-behavior) a la tarjeta de prompt y le da foco. */
function goToPrompt(e: MouseEvent<HTMLAnchorElement>, id: string): void {
  const card = document.getElementById(id);
  if (!card) return;
  e.preventDefault();
  card.scrollIntoView({ block: "center" });
  card.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}

export interface MatrixViewProps {
  onOpenPrompt?: (promptId: string) => void;
  onOpenConcept?: (conceptId: string) => void;
}

/** Matriz de intersección: selectores con conteo dinámico, filtro por `IntersectionType` y cruces operativos. */
export function MatrixView({ onOpenPrompt, onOpenConcept }: MatrixViewProps = {}): ReactNode {
  const [a, setA] = useState<DomainCategory>("diseno_visual_ui");
  const [b, setB] = useState<DomainCategory>("cro_conversion");
  const [relationFilter, setRelationFilter] = useState<RelationFilter>("TODOS");

  const countsForB = useMemo(() => {
    const map = {} as Record<DomainCategory, number>;
    for (const d of DOMAINS) {
      map[d] = d === a ? 0 : edgesBetween(dataset.edges, nodeById, a, d).length;
    }
    return map;
  }, [a]);

  const matches: InterdisciplinaryEdge[] = useMemo(() => edgesBetween(dataset.edges, nodeById, a, b), [a, b]);
  const countsByRelation = useMemo(() => relationCounts(matches), [matches]);

  const effectiveRelation: RelationFilter =
    relationFilter !== "TODOS" && countsByRelation[relationFilter] === 0 ? "TODOS" : relationFilter;

  const visibleMatches: InterdisciplinaryEdge[] = useMemo(
    () => (effectiveRelation === "TODOS" ? matches : matches.filter((e) => e.relation === effectiveRelation)),
    [matches, effectiveRelation],
  );

  function handleSelectA(nextA: DomainCategory): void {
    setA(nextA);
    setRelationFilter("TODOS");
    // Si el Dominio B actual coincide con el nuevo A o no tiene cruces con él, selecciona el mejor B disponible.
    if (b === nextA || edgesBetween(dataset.edges, nodeById, nextA, b).length === 0) {
      let bestDomain: DomainCategory | null = null;
      let bestCount = 0;
      for (const candidate of DOMAINS) {
        if (candidate === nextA) continue;
        const count = edgesBetween(dataset.edges, nodeById, nextA, candidate).length;
        if (count > bestCount) {
          bestCount = count;
          bestDomain = candidate;
        }
      }
      if (bestDomain) setB(bestDomain);
    }
  }

  function handleSelectB(nextB: DomainCategory): void {
    if (nextB === a || countsForB[nextB] === 0) return;
    setB(nextB);
    setRelationFilter("TODOS");
  }

  function handleSwap(): void {
    setA(b);
    setB(a);
  }

  function exportSynthesis(): void {
    downloadText(`sintesis-${a}-${b}.md`, buildSynthesis(a, b, visibleMatches, nodeById, todayISO()));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="matrix-controls no-print flex flex-col gap-5 rounded-xl border-2 border-gray-800 bg-black/50 p-4 sm:p-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-start">
          {/* Dominio A: conteo global de cruces */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-gray-400">
              Dominio A <span className="font-normal text-gray-500">(total de cruces)</span>
            </span>
            <div role="group" aria-label="Dominio A" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              {DOMAINS.map((d) => {
                const selected = a === d;
                const total = GLOBAL_DOMAIN_COUNTS[d];
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectA(d)}
                    className={`flex items-center justify-between gap-2 rounded-lg border-2 px-3 py-2 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                      selected
                        ? "border-yellow-300 bg-yellow-300/15 text-white"
                        : "border-gray-700 bg-black text-gray-200 hover:border-gray-500 hover:text-white"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: DOMAIN_STYLES[d].fill }}
                      />
                      <span className="truncate">{DOMAIN_LABELS[d]}</span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                        selected ? "bg-yellow-300 text-black" : "bg-gray-800 text-gray-300"
                      }`}
                    >
                      {total}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botón Intercambiar */}
          <div className="flex items-center justify-center lg:pt-6">
            <Tip id="tip-swap" text="Intercambia el Dominio A y el B para ver el mismo cruce desde el otro lado.">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Intercambiar dominios"
                aria-describedby="tip-swap"
                className="w-full rounded-lg border-2 border-gray-600 bg-black px-4 py-2 text-lg text-white hover:border-yellow-300 focus-visible:border-yellow-300 focus-visible:outline-none lg:w-auto"
              >
                <span aria-hidden="true" className="inline-block rotate-90 lg:rotate-0">
                  ⇄
                </span>
              </button>
            </Tip>
          </div>

          {/* Dominio B: conteo reactivo respecto a Dominio A */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-gray-400">
              Dominio B <span className="font-normal text-gray-500">(cruces con {DOMAIN_LABELS[a]})</span>
            </span>
            <div role="group" aria-label="Dominio B" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              {DOMAINS.map((d) => {
                const selected = b === d;
                const pairCount = countsForB[d];
                const isDisabled = d === a || pairCount === 0;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={isDisabled}
                    aria-pressed={selected}
                    onClick={() => handleSelectB(d)}
                    className={`flex items-center justify-between gap-2 rounded-lg border-2 px-3 py-2 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                      isDisabled
                        ? "cursor-not-allowed border-gray-800 bg-black/50 text-gray-500 opacity-30"
                        : selected
                          ? "border-yellow-300 bg-yellow-300/15 text-white"
                          : "border-gray-700 bg-black text-gray-200 hover:border-gray-500 hover:text-white"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: DOMAIN_STYLES[d].fill }}
                      />
                      <span className="truncate">{DOMAIN_LABELS[d]}</span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                        selected ? "bg-yellow-300 text-black" : "bg-gray-800 text-gray-300"
                      }`}
                    >
                      {pairCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Acciones de exportación */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-800 pt-4">
          <p className="text-sm text-gray-300" aria-live="polite">
            <span className="font-bold text-white">{visibleMatches.length}</span>{" "}
            {visibleMatches.length === 1 ? "cruce" : "cruces"} entre{" "}
            <span className="font-semibold text-white">{DOMAIN_LABELS[a]}</span> y{" "}
            <span className="font-semibold text-white">{DOMAIN_LABELS[b]}</span>
            {effectiveRelation !== "TODOS" ? (
              <span className="text-yellow-300"> · filtro: {RELATION_LABELS[effectiveRelation]}</span>
            ) : null}
          </p>
          <div className="flex flex-wrap gap-2">
            <Tip
              id="tip-export"
              text="Descarga un archivo .md con los cruces mostrados, listo para NotebookLM o tus notas. Requiere al menos un cruce."
            >
              <button
                type="button"
                disabled={visibleMatches.length === 0}
                onClick={exportSynthesis}
                aria-describedby="tip-export"
                className="w-full rounded-lg bg-yellow-300 px-4 py-2 text-sm font-semibold text-black hover:bg-yellow-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-gray-800 disabled:text-gray-500 sm:w-auto"
              >
                Exportar Síntesis (.md)
              </button>
            </Tip>
            <Tip
              id="tip-print"
              align="end"
              text="Abre la impresión con solo el título y las tarjetas del cruce. Elige «Guardar como PDF» como destino. Requiere al menos un cruce."
            >
              <button
                type="button"
                disabled={visibleMatches.length === 0}
                onClick={() => window.print()}
                aria-describedby="tip-print"
                className="w-full rounded-lg border-2 border-gray-500 px-4 py-2 text-sm font-semibold text-white enabled:hover:border-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:border-gray-800 disabled:text-gray-500 sm:w-auto"
              >
                Imprimir Ficha (PDF)
              </button>
            </Tip>
          </div>
        </div>
      </div>

      {/* Barra de chips de filtro por IntersectionType */}
      <div
        role="group"
        aria-label="Filtrar cruces por tipo de relación"
        className="no-print flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          aria-pressed={effectiveRelation === "TODOS"}
          onClick={() => setRelationFilter("TODOS")}
          className={`flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
            effectiveRelation === "TODOS"
              ? "border-yellow-300 bg-yellow-300 text-black"
              : "border-gray-700 bg-black text-gray-200 hover:border-gray-500"
          }`}
        >
          <span>Todos</span>
          <span
            className={`rounded-full px-1.5 py-0.5 text-[11px] ${
              effectiveRelation === "TODOS" ? "bg-black/15 text-black" : "bg-gray-800 text-gray-300"
            }`}
          >
            {matches.length}
          </span>
        </button>

        {RELATIONS.map((rel) => {
          const count = countsByRelation[rel];
          const active = effectiveRelation === rel;
          const disabled = count === 0;
          return (
            <button
              key={rel}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => setRelationFilter(rel)}
              className={`flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                disabled
                  ? "cursor-not-allowed border-gray-800 bg-black/40 text-gray-500 opacity-30"
                  : active
                    ? "border-yellow-300 bg-yellow-300 text-black"
                    : `${RELATION_STYLES[rel]} bg-black hover:brightness-125`
              }`}
            >
              <span>{RELATION_LABELS[rel]}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                  active ? "bg-black/15 text-black" : "bg-gray-800 text-gray-300"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Solo se ve al imprimir: sustituye a selectores y botones como encabezado de la ficha. */}
      <h2 className="hidden text-xl font-bold print:block">
        Síntesis Operativa: {DOMAIN_LABELS[a]} ↔ {DOMAIN_LABELS[b]} ({visibleMatches.length}{" "}
        {visibleMatches.length === 1 ? "cruce" : "cruces"})
      </h2>

      {visibleMatches.length === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-gray-700 p-6 text-gray-400">
          Aún no hay aristas definidas para este par de dominios.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {visibleMatches.map((edge: InterdisciplinaryEdge) => {
            const source = nodeById.get(edge.sourceConceptId);
            const target = nodeById.get(edge.targetConceptId);
            if (!source || !target) return null;
            return (
              <li
                key={edge.id}
                className="print-card flex min-w-0 flex-col gap-4 rounded-xl border-2 border-white bg-black p-5"
              >
                <span
                  className={`self-start rounded-full border-2 px-3 py-0.5 text-xs font-bold uppercase ${RELATION_STYLES[edge.relation]}`}
                >
                  {RELATION_LABELS[edge.relation]}
                </span>
                <div className="flex flex-col gap-2 text-white">
                  <div className="flex flex-wrap items-center gap-2">
                    <DomainBadge domain={source.domain} />
                    {onOpenConcept ? (
                      <button
                        type="button"
                        onClick={() => onOpenConcept(source.id)}
                        className="text-left font-semibold underline-offset-4 hover:text-yellow-300 hover:underline"
                      >
                        {source.name}
                      </button>
                    ) : (
                      <span className="font-semibold">{source.name}</span>
                    )}
                  </div>
                  <span aria-hidden="true" className="text-gray-500">
                    ↓
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <DomainBadge domain={target.domain} />
                    {onOpenConcept ? (
                      <button
                        type="button"
                        onClick={() => onOpenConcept(target.id)}
                        className="text-left font-semibold underline-offset-4 hover:text-yellow-300 hover:underline"
                      >
                        {target.name}
                      </button>
                    ) : (
                      <span className="font-semibold">{target.name}</span>
                    )}
                  </div>
                </div>
                <p className="text-gray-300">{edge.description}</p>
                <div className="print-highlight rounded-lg bg-yellow-300 p-4 text-black">
                  <p className="text-xs font-bold uppercase">Aplicación operativa</p>
                  <p className="mt-1 font-medium">{edge.operationalApplication}</p>
                </div>
                <a
                  href={`#prompt-${promptForEdge(edge, PROMPTS, nodeById).id}`}
                  onClick={(e) => {
                    const pid = promptForEdge(edge, PROMPTS, nodeById).id;
                    if (onOpenPrompt) {
                      e.preventDefault();
                      onOpenPrompt(pid);
                    } else {
                      goToPrompt(e, `prompt-${pid}`);
                    }
                  }}
                  className="no-print mt-auto rounded-lg border-2 border-gray-500 px-4 py-2 text-center text-sm font-semibold text-white hover:border-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  ⚡ Generar Prompt de este cruce →
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
