"use client";

import { useState, type ReactNode } from "react";
import type { ConceptNode, DomainCategory, InterdisciplinaryEdge } from "@/types/knowledge";
import { DOMAINS, DOMAIN_LABELS, DOMAIN_STYLES, RELATION_LABELS, formatNotebookOrigin, normalize } from "@/lib/knowledge";
import { dataset, nodeById } from "@/lib/dataset";
import { DomainBadge } from "@/components/DomainBadge";

const COLUMN_W = 420; // ancho mínimo de cada columna de dominio
const X_OFFSET = 60; // margen lateral del SVG, a cada lado
const MIN_SVG_W = 1200;
const MIN_SVG_H = 560;
const ROW_H = 85; // separación vertical entre nodos de una columna: deja espacio para etiquetas de 2 líneas
const HEADER_H = 60;
const BOTTOM_PAD = 40; // aire bajo el último nodo, para que no choque con la barra de desplazamiento
const NODE_R = 7;
const LABEL_CHARS = 26; // máx. de caracteres por línea de etiqueta
const LABEL_LINES = 2;
const LINE_H = 13;
const HIT_W = 190; // zona sensible alrededor de punto + etiqueta
const BOW = 70; // cuánto se abre la curva de una arista dentro de la misma columna
const ACCENT = "#fde047";
const INITIAL_VISIBLE_TAGS = 14;

interface Pos {
  x: number;
  y: number;
  labelRight: boolean;
}

interface DrawnEdge {
  edge: InterdisciplinaryEdge;
  d: string;
}

// --- Layout: una columna por dominio presente en los nodos; todo se calcula una vez (dataset estático). ---
const DOMAIN_ORDER: readonly DomainCategory[] = ["arquitectura_informacion", "diseno_visual_ui", "ingenieria_frontend", "microinteracciones", "cro_conversion"];
const DOMAINS_PRESENT: DomainCategory[] = Array.from(new Set(dataset.nodes.map((n: ConceptNode) => n.domain)));
const ACTIVE_DOMAINS: DomainCategory[] = [
  ...DOMAIN_ORDER.filter((d) => DOMAINS_PRESENT.includes(d)),
  ...DOMAINS_PRESENT.filter((d) => !DOMAIN_ORDER.includes(d)),
];

const COLUMNS: { domain: DomainCategory; nodes: ConceptNode[] }[] = ACTIVE_DOMAINS.map((d: DomainCategory) => ({
  domain: d,
  nodes: dataset.nodes.filter((n: ConceptNode) => n.domain === d).sort((a, b) => a.name.localeCompare(b.name, "es")),
}));

const MAX_COUNT: number = Math.max(...COLUMNS.map((c) => c.nodes.length));
const SVG_W: number = Math.max(MIN_SVG_W, 2 * X_OFFSET + COLUMNS.length * COLUMN_W);
const COL_W: number = (SVG_W - 2 * X_OFFSET) / COLUMNS.length;
const SVG_H: number = Math.max(MIN_SVG_H, HEADER_H + MAX_COUNT * ROW_H + BOTTOM_PAD);
const BODY_H: number = SVG_H - HEADER_H - BOTTOM_PAD;

function columnCenter(ci: number): number {
  return X_OFFSET + ci * COL_W + COL_W / 2;
}

const POSITIONS: ReadonlyMap<string, Pos> = new Map(
  COLUMNS.flatMap((col, ci) =>
    col.nodes.map((n, i): [string, Pos] => [
      n.id,
      {
        x: columnCenter(ci),
        y: HEADER_H + BODY_H / 2 + (i - (col.nodes.length - 1) / 2) * ROW_H,
        labelRight: ci < COLUMNS.length / 2 && ci < COLUMNS.length - 1,
      },
    ]),
  ),
);

function edgePath(a: Pos, b: Pos): string {
  if (a.x === b.x) {
    const bx = a.x + (a.labelRight ? -BOW : BOW);
    return `M ${a.x} ${a.y} C ${bx} ${a.y}, ${bx} ${b.y}, ${b.x} ${b.y}`;
  }
  const mid = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`;
}

const DRAWN_EDGES: DrawnEdge[] = dataset.edges.flatMap((edge: InterdisciplinaryEdge): DrawnEdge[] => {
  const a = POSITIONS.get(edge.sourceConceptId);
  const b = POSITIONS.get(edge.targetConceptId);
  return a && b ? [{ edge, d: edgePath(a, b) }] : [];
});

const NEIGHBORS: ReadonlyMap<string, ReadonlySet<string>> = (() => {
  const m = new Map<string, Set<string>>();
  for (const e of dataset.edges) {
    m.set(e.sourceConceptId, (m.get(e.sourceConceptId) ?? new Set<string>()).add(e.targetConceptId));
    m.set(e.targetConceptId, (m.get(e.targetConceptId) ?? new Set<string>()).add(e.sourceConceptId));
  }
  return m;
})();

const ALL_AUTHORS: string[] = [...new Set(dataset.nodes.flatMap((n) => n.sources.map((s) => s.author)))].sort((a, b) =>
  a.localeCompare(b, "es"),
);
const ALL_TAGS: string[] = [...new Set(dataset.nodes.flatMap((n) => n.tags))].sort((a, b) => a.localeCompare(b, "es"));

/** Parte el nombre en hasta LABEL_LINES líneas; si no cabe, recorta la última con «…». */
function wrapLabel(name: string): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of name.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > LABEL_CHARS && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  lines.push(line);
  const shown = lines.slice(0, LABEL_LINES).map((l) => (l.length > LABEL_CHARS ? `${l.slice(0, LABEL_CHARS - 1)}…` : l));
  if (lines.length > LABEL_LINES) shown[LABEL_LINES - 1] = `${shown[LABEL_LINES - 1].replace(/…$/, "").slice(0, LABEL_CHARS - 1)}…`;
  return shown;
}

export interface GraphExplorerProps {
  selectedId?: string | null;
  onSelectId?: (id: string | null) => void;
}

/** Explorador conceptual: columnas por dominio, aristas en curvas de Bézier, zoom y foco interactivo. */
export function GraphExplorer({ selectedId: controlledSelectedId, onSelectId }: GraphExplorerProps = {}): ReactNode {
  const [domain, setDomain] = useState<DomainCategory | "">("");
  const [author, setAuthor] = useState<string>("");
  const [tags, setTags] = useState<ReadonlySet<string>>(new Set());
  const [tagFilter, setTagFilter] = useState<string>("");
  const [showAllTags, setShowAllTags] = useState<boolean>(false);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<"fit" | number>("fit");

  const selectedId = controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;
  const setSelectedId = (id: string | null): void => {
    if (onSelectId) onSelectId(id);
    else setInternalSelectedId(id);
  };

  const visible: ConceptNode[] = dataset.nodes.filter(
    (n: ConceptNode): boolean =>
      (domain === "" || n.domain === domain) &&
      (author === "" || n.sources.some((s) => s.author === author)) &&
      [...tags].every((t: string) => n.tags.includes(t)),
  );
  const visibleIds = new Set(visible.map((n) => n.id));
  const selected: ConceptNode | undefined = selectedId ? nodeById.get(selectedId) : undefined;
  const connections: InterdisciplinaryEdge[] = selected
    ? dataset.edges.filter((e) => e.sourceConceptId === selected.id || e.targetConceptId === selected.id)
    : [];

  const focusId: string | null = hoveredId ?? selectedId;
  const near: ReadonlySet<string> | undefined = focusId ? NEIGHBORS.get(focusId) : undefined;
  const isIncident = (e: InterdisciplinaryEdge): boolean =>
    focusId !== null && (e.sourceConceptId === focusId || e.targetConceptId === focusId);
  const edgesOrdered: DrawnEdge[] = [...DRAWN_EDGES].sort((a, b) => Number(isIncident(a.edge)) - Number(isIncident(b.edge)));

  const hasFilters = domain !== "" || author !== "" || tags.size > 0;
  const normTagFilter = normalize(tagFilter.trim());
  const filteredTags = normTagFilter ? ALL_TAGS.filter((t) => normalize(t).includes(normTagFilter)) : ALL_TAGS;
  const displayedTags =
    showAllTags || normTagFilter
      ? filteredTags
      : [...new Set([...tags, ...filteredTags.slice(0, INITIAL_VISIBLE_TAGS)])];

  function toggleTag(tag: string): void {
    const next = new Set(tags);
    if (next.has(tag)) next.delete(tag);
    else next.add(tag);
    setTags(next);
  }

  function clearFilters(): void {
    setDomain("");
    setAuthor("");
    setTags(new Set());
    setTagFilter("");
  }

  function stepZoom(delta: number): void {
    setZoom((prev) => {
      const base = prev === "fit" ? 0.75 : prev;
      return Math.min(1.5, Math.max(0.45, Math.round((base + delta) * 100) / 100));
    });
  }

  const selectClass =
    "rounded-lg border-2 border-gray-600 bg-black px-3 py-2 text-white focus:border-yellow-300 focus:outline-none";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-sm font-semibold text-gray-300">
          Filtrar por dominio
          <select value={domain} onChange={(e) => setDomain(e.target.value as DomainCategory | "")} className={selectClass}>
            <option value="">Todos ({dataset.nodes.length})</option>
            {DOMAINS.map((d) => (
              <option key={d} value={d}>
                {DOMAIN_LABELS[d]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1 text-sm font-semibold text-gray-300">
          Autor
          <select value={author} onChange={(e) => setAuthor(e.target.value)} className={selectClass}>
            <option value="">Todos ({ALL_AUTHORS.length})</option>
            {ALL_AUTHORS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border-2 border-gray-600 px-3 py-2 text-sm font-semibold text-gray-200 hover:border-yellow-300 hover:text-yellow-300"
          >
            Limpiar filtros
          </button>
        ) : null}
      </div>

      <fieldset className="flex flex-col gap-3 rounded-xl border border-gray-800 bg-black/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-sm font-semibold text-gray-300">
            Etiquetas {tags.size > 0 ? `(${tags.size} activas · todas deben coincidir)` : "(todas deben coincidir)"}
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              placeholder="Filtrar etiquetas…"
              aria-label="Filtrar etiquetas"
              className="w-44 rounded-lg border border-gray-700 bg-black px-2.5 py-1 text-xs text-white placeholder:text-gray-500 focus:border-yellow-300 focus:outline-none"
            />
            {!normTagFilter && ALL_TAGS.length > INITIAL_VISIBLE_TAGS ? (
              <button
                type="button"
                onClick={() => setShowAllTags((v) => !v)}
                className="rounded-lg border border-gray-700 px-2.5 py-1 text-xs font-semibold text-yellow-300 hover:border-yellow-300"
              >
                {showAllTags ? "Mostrar menos" : `Ver todas (${ALL_TAGS.length})`}
              </button>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {displayedTags.length === 0 ? (
            <span className="text-xs text-gray-500">Ninguna etiqueta coincide con «{tagFilter}».</span>
          ) : (
            displayedTags.map((tag) => (
              <button
                key={tag}
                type="button"
                aria-pressed={tags.has(tag)}
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  tags.has(tag)
                    ? "border-yellow-300 bg-yellow-300 text-black"
                    : "border-gray-700 text-gray-200 hover:border-gray-400"
                }`}
              >
                #{tag}
              </button>
            ))
          )}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
          <span>
            Mostrando {visible.length} de {dataset.nodes.length} conceptos · Haz clic en un nodo para ver su ficha
          </span>
          <div className="flex items-center gap-1.5" role="group" aria-label="Controles de zoom del grafo">
            <button
              type="button"
              onClick={() => stepZoom(-0.15)}
              className="rounded border border-gray-700 bg-black px-2 py-1 font-semibold text-gray-200 hover:border-yellow-300"
              aria-label="Alejar grafo"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setZoom("fit")}
              className={`rounded border px-2.5 py-1 font-semibold ${
                zoom === "fit"
                  ? "border-yellow-300 bg-yellow-300 text-black"
                  : "border-gray-700 bg-black text-gray-200 hover:border-yellow-300"
              }`}
            >
              Ajustar
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className={`rounded border px-2.5 py-1 font-semibold ${
                zoom === 1
                  ? "border-yellow-300 bg-yellow-300 text-black"
                  : "border-gray-700 bg-black text-gray-200 hover:border-yellow-300"
              }`}
            >
              100%
            </button>
            <button
              type="button"
              onClick={() => stepZoom(0.15)}
              className="rounded border border-gray-700 bg-black px-2 py-1 font-semibold text-gray-200 hover:border-yellow-300"
              aria-label="Acercar grafo"
            >
              +
            </button>
          </div>
        </div>

        <div className="max-h-[70vh] overflow-auto rounded-xl border-2 border-gray-700 bg-black">
          <svg
            width={zoom === "fit" ? undefined : Math.round(SVG_W * zoom)}
            height={zoom === "fit" ? undefined : Math.round(SVG_H * zoom)}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="group"
            aria-label="Grafo de conceptos por dominio"
            className={zoom === "fit" ? "block h-auto min-w-[900px] w-full" : "block"}
          >
            {COLUMNS.map((col, ci) => {
              const cx = columnCenter(ci);
              return (
                <g key={col.domain}>
                  <line x1={cx} y1={HEADER_H - 8} x2={cx} y2={SVG_H - 16} stroke="#1f2937" strokeWidth={1} />
                  <text x={cx} y={34} textAnchor="middle" fill={DOMAIN_STYLES[col.domain].fill} fontSize="14" fontWeight="700">
                    {DOMAIN_LABELS[col.domain]} ({col.nodes.length})
                  </text>
                </g>
              );
            })}

            {edgesOrdered.map(({ edge, d }) => {
              const incident = isIncident(edge);
              const shown = visibleIds.has(edge.sourceConceptId) && visibleIds.has(edge.targetConceptId);
              return (
                <path
                  key={edge.id}
                  d={d}
                  fill="none"
                  stroke={incident ? ACCENT : "#9ca3af"}
                  strokeWidth={incident ? 2.5 : 1.5}
                  opacity={!shown ? 0.06 : incident ? 1 : focusId ? 0.14 : 0.32}
                  className="transition-opacity"
                />
              );
            })}

            {dataset.nodes.map((n: ConceptNode) => {
              const p = POSITIONS.get(n.id);
              if (!p) return null;
              const shown = visibleIds.has(n.id);
              const inFocus = n.id === focusId;
              const dimmed = focusId !== null && !inFocus && !near?.has(n.id);
              const lines: string[] = wrapLabel(n.name);
              const labelX: number = p.labelRight ? p.x + NODE_R + 8 : p.x - NODE_R - 8;
              return (
                <g
                  key={n.id}
                  role="button"
                  tabIndex={shown ? 0 : -1}
                  aria-label={n.name}
                  aria-pressed={selectedId === n.id}
                  opacity={!shown ? 0.22 : dimmed ? 0.55 : 1}
                  className="cursor-pointer focus:outline-none [&:focus-visible>circle]:stroke-yellow-300"
                  onMouseEnter={() => setHoveredId(n.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(n.id)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => setSelectedId(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(n.id);
                    }
                  }}
                >
                  <title>{n.name}</title>
                  <rect
                    x={p.labelRight ? p.x - NODE_R - 4 : p.x - HIT_W + NODE_R + 4}
                    y={p.y - ROW_H / 2 + 2}
                    width={HIT_W}
                    height={ROW_H - 4}
                    fill="transparent"
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={NODE_R}
                    fill={DOMAIN_STYLES[n.domain].fill}
                    stroke={inFocus || selectedId === n.id ? ACCENT : "#000"}
                    strokeWidth={3}
                  />
                  <text
                    x={labelX}
                    y={p.y + 4 - ((lines.length - 1) * LINE_H) / 2}
                    textAnchor={p.labelRight ? "start" : "end"}
                    fill={inFocus ? ACCENT : "#f9fafb"}
                    fontSize="11.5"
                    fontWeight={inFocus ? 700 : 500}
                    stroke="#000"
                    strokeWidth={4}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                  >
                    {lines.map((l: string, k: number) => (
                      <tspan key={k} x={labelX} dy={k === 0 ? 0 : LINE_H}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ul className="flex max-h-[34rem] flex-col gap-2 overflow-y-auto pr-1" aria-label="Conceptos filtrados">
          {visible.length === 0 ? <li className="text-gray-400">Ningún concepto coincide con los filtros.</li> : null}
          {visible.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => setSelectedId(n.id)}
                onMouseEnter={() => setHoveredId(n.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex w-full flex-wrap items-center gap-2 rounded-lg border-2 px-3 py-2 text-left text-white ${
                  selectedId === n.id ? "border-yellow-300 bg-yellow-300/10" : "border-gray-700 hover:border-gray-500"
                }`}
              >
                <DomainBadge domain={n.domain} />
                <span>{n.name}</span>
              </button>
            </li>
          ))}
        </ul>

        {selected ? (
          <article
            id="concept-detail-panel"
            className="self-start rounded-xl border-2 border-white bg-black p-5 text-white"
            aria-live="polite"
          >
            <DomainBadge domain={selected.domain} />
            <h3 className="mt-2 text-xl font-bold">{selected.name}</h3>
            <p className="mt-2 text-gray-300">{selected.summary}</p>
            <p className="mt-3 text-sm">
              <span className="font-bold text-yellow-300">Mecanismo: </span>
              {selected.coreMechanism}
            </p>
            <div className="mt-4 border-t border-gray-800 pt-3">
              <h4 className="text-xs font-bold uppercase tracking-wide text-gray-400">Fuentes de respaldo</h4>
              <ul className="mt-2 flex flex-col gap-2 text-sm text-gray-300">
                {selected.sources.map((s) => (
                  <li key={`${s.title}-${s.author}`} className="rounded-lg border border-gray-800 bg-gray-950 p-2.5">
                    <p className="font-semibold text-white">{s.title}</p>
                    <p className="text-xs text-gray-400">
                      {s.author} · <span className="text-gray-300">{formatNotebookOrigin(s.notebookOrigin)}</span> ·
                      relevancia {s.relevanceScore}/5
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {selected.tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTag(t)}
                  className="rounded-full border border-gray-700 px-2 py-0.5 text-xs text-gray-300 hover:border-yellow-300 hover:text-yellow-300"
                >
                  #{t}
                </button>
              ))}
            </div>
            <h4 className="mt-4 text-sm font-bold uppercase text-gray-300">Conexiones ({connections.length})</h4>
            <ul className="mt-2 flex flex-col gap-2">
              {connections.map((e) => {
                const otherId = e.sourceConceptId === selected.id ? e.targetConceptId : e.sourceConceptId;
                const other = nodeById.get(otherId);
                if (!other) return null;
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(other.id)}
                      className="text-left underline decoration-yellow-300 underline-offset-4 hover:text-yellow-300"
                    >
                      {e.sourceConceptId === selected.id ? "→" : "←"} {other.name}
                    </button>
                    <span className="ml-2 text-xs text-gray-400">({RELATION_LABELS[e.relation]})</span>
                  </li>
                );
              })}
            </ul>
          </article>
        ) : (
          <p className="rounded-xl border-2 border-dashed border-gray-800 bg-black/40 p-5 text-sm text-gray-400">
            Selecciona un concepto del grafo o de la lista para ver su mecanismo, fuentes originales y conexiones.
          </p>
        )}
      </div>
    </div>
  );
}
