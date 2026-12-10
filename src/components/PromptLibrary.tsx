"use client";

import { useMemo, useState, type ReactNode } from "react";
import { PROMPTS, interpolatePromptSegments, resolveVars, type PromptVars } from "@/data/prompts";
import { nodeById } from "@/lib/dataset";
import { CopyButton } from "@/components/CopyButton";

interface FieldDef {
  key: keyof PromptVars;
  question: string;
  techLabel: string;
  placeholder: string;
  help: string;
}

const FIELDS: readonly FieldDef[] = [
  {
    key: "proyecto",
    question: "1. ¿Qué tipo de proyecto estás diseñando?",
    techLabel: "Tipo de Proyecto",
    placeholder: "Ej. Landing page de una clínica dental",
    help: "Di qué es y para quién, con el detalle que tengas.",
  },
  {
    key: "stack",
    question: "2. ¿Con qué lo construyes?",
    techLabel: "Stack Técnico",
    placeholder: "Ej. Next.js + TypeScript + Tailwind CSS",
    help: "Framework, lenguaje y librería de estilos. Así el código sale listo para pegar.",
  },
  {
    key: "objetivo",
    question: "3. ¿Qué quieres lograr?",
    techLabel: "Objetivo Principal",
    placeholder: "Ej. Que más visitantes agenden una cita desde el móvil",
    help: "La acción o resultado que más importa. Se usa en los cinco prompts.",
  },
];

interface GoalOption {
  promptId: string;
  label: string;
  summary: string;
}

const GOALS: readonly GoalOption[] = [
  {
    promptId: "sistema-tipografico-espaciado",
    label: "Ordenar la tipografía y el espaciado",
    summary: "Escala modular y retícula 4/8pt convertidas en tokens para tu stack.",
  },
  {
    promptId: "pantalla-conversion-sin-friccion",
    label: "Convertir más visitas en acciones",
    summary: "Una acción dominante, prueba social junto al botón y menos decisiones.",
  },
  {
    promptId: "microinteracciones-rendimiento",
    label: "Hacerla fluida, rápida y accesible",
    summary: "Respuesta inmediata, movimiento natural y presupuesto de Core Web Vitals.",
  },
];

interface ExamplePreset {
  label: string;
  vars: PromptVars;
}

const EXAMPLES: readonly ExamplePreset[] = [
  {
    label: "Landing de clínica",
    vars: {
      proyecto: "Landing page de una clínica dental privada",
      stack: "Next.js + TypeScript + Tailwind CSS",
      objetivo: "Que más visitantes agenden una cita desde el móvil",
    },
  },
  {
    label: "Panel SaaS",
    vars: {
      proyecto: "Panel de control de un SaaS de facturación",
      stack: "React + Vite + CSS Modules",
      objetivo: "Que los usuarios nuevos creen su primera factura en menos de 2 minutos",
    },
  },
  {
    label: "Tienda online",
    vars: {
      proyecto: "Tienda online de ropa deportiva",
      stack: "Next.js + Tailwind CSS + Stripe",
      objetivo: "Reducir el abandono en el pago",
    },
  },
];

export interface PromptLibraryProps {
  onOpenConcept?: (conceptId: string) => void;
}

const EMPTY_VARS: PromptVars = { proyecto: "", stack: "", objetivo: "" };
const BASE_TEMPLATES: ReadonlyMap<string, string> = new Map(
  PROMPTS.map((p) => [p.id, p.build(resolveVars(EMPTY_VARS))]),
);

/** Banco de prompts modelo con modo guiado para principiantes e interpolación reactiva en memoria. */
export function PromptLibrary({ onOpenConcept }: PromptLibraryProps = {}): ReactNode {
  const [vars, setVars] = useState<PromptVars>(EMPTY_VARS);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  const filledCount = FIELDS.filter((f) => vars[f.key].trim() !== "").length;
  const allFilled = filledCount === FIELDS.length;
  const activeGoal = GOALS.find((g) => g.promptId === selectedGoal) ?? null;

  const renderedPrompts = useMemo(
    () =>
      PROMPTS.map((p) => {
        const template = BASE_TEMPLATES.get(p.id) ?? p.build(resolveVars(EMPTY_VARS));
        const segments = interpolatePromptSegments(template, vars);
        const plainText = segments.map((s) => s.text).join("");
        return { prompt: p, segments, plainText };
      }),
    [vars],
  );

  function focusPrompt(promptId: string): void {
    setSelectedGoal((prev) => (prev === promptId ? null : promptId));
    requestAnimationFrame(() => {
      const card = document.getElementById(`prompt-${promptId}`);
      if (card) {
        card.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Paso 1: Elegir objetivo en lenguaje cotidiano */}
      <div className="flex flex-col gap-3 rounded-xl border-2 border-gray-700 bg-black/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-yellow-300">Paso 1 · Opcional</p>
            <h3 className="text-base font-bold text-white">¿Qué quieres lograr hoy?</h3>
          </div>
          {selectedGoal ? (
            <button
              type="button"
              onClick={() => setSelectedGoal(null)}
              className="text-xs font-semibold text-gray-400 underline-offset-4 hover:text-yellow-300 hover:underline"
            >
              Ver los 3 prompts sin resaltar
            </button>
          ) : null}
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {GOALS.map((g) => {
            const active = selectedGoal === g.promptId;
            return (
              <button
                key={g.promptId}
                type="button"
                aria-pressed={active}
                onClick={() => focusPrompt(g.promptId)}
                className={`flex flex-col gap-1 rounded-xl border-2 p-3.5 text-left transition-colors ${
                  active
                    ? "border-yellow-300 bg-yellow-300/15 text-white"
                    : "border-gray-700 bg-black text-gray-200 hover:border-gray-500"
                }`}
              >
                <span className={`text-sm font-bold ${active ? "text-yellow-300" : "text-white"}`}>{g.label}</span>
                <span className="text-xs text-gray-400">{g.summary}</span>
              </button>
            );
          })}
        </div>
        {activeGoal ? (
          <p className="text-xs text-yellow-200/90">
            Resaltamos abajo el prompt ideal para este objetivo. Llena las 3 preguntas y cópialo tal cual.
          </p>
        ) : null}
      </div>

      {/* Paso 2: Preguntas simples + ejemplos de 1 clic */}
      <div className="flex flex-col gap-4 rounded-xl border-2 border-gray-600 bg-black/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-yellow-300">Paso 2 · Tus datos</p>
            <h3 className="text-base font-bold text-white">Personalizar Variables del Prompt</h3>
            <p className="mt-0.5 text-sm text-gray-400">
              No necesitas ser experto en diseño ni en prompting: lo que escribas se inserta automáticamente y se resalta en verde dentro de cada prompt.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              aria-live="polite"
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                allFilled
                  ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                  : "border-amber-300/60 bg-amber-300/10 text-amber-200"
              }`}
            >
              {allFilled ? "✓ 3/3 listo para copiar" : `${filledCount}/3 campos completos`}
            </span>
            <button
              type="button"
              disabled={filledCount === 0}
              onClick={() => setVars(EMPTY_VARS)}
              className="rounded-lg border border-gray-700 px-3 py-1 text-xs font-semibold text-gray-300 transition-colors enabled:hover:border-red-400 enabled:hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Limpiar variables
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
          <span className="font-semibold text-gray-300">¿No sabes cómo empezar? Prueba un ejemplo:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => setVars(ex.vars)}
              className="rounded-full border border-gray-700 bg-black px-3 py-1 text-xs font-medium text-gray-200 hover:border-yellow-300 hover:text-yellow-300"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {FIELDS.map((f) => (
            <label key={f.key} className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-white">
              <span>{f.question}</span>
              <span className="text-xs font-normal text-gray-400">{f.techLabel}</span>
              <input
                type="text"
                value={vars[f.key]}
                placeholder={f.placeholder}
                onChange={(e) => setVars({ ...vars, [f.key]: e.target.value })}
                className="w-full rounded-lg border-2 border-gray-600 bg-black px-3 py-2 text-base font-normal text-white placeholder:text-gray-600 focus:border-yellow-300 focus:outline-none"
              />
              <span className="text-xs font-normal text-gray-500">{f.help}</span>
            </label>
          ))}
        </div>

        {!allFilled ? (
          <p className="text-xs text-amber-200/80">
            Nota: los campos que dejes vacíos aparecerán entre [CORCHETES] dentro del prompt para que los completes después.
          </p>
        ) : null}
      </div>

      {/* Paso 3: Mini-guía rápida de cómo usarlo */}
      <details
        open
        className="rounded-xl border border-gray-800 bg-black/50 px-5 py-3.5 text-sm text-gray-300"
      >
        <summary className="cursor-pointer font-semibold text-yellow-300 focus-visible:outline-2 focus-visible:outline-yellow-300">
          Paso 3 · Cómo sacarle el máximo provecho en 3 pasos
        </summary>
        <ol className="mt-3 grid gap-3 text-xs text-gray-300 sm:grid-cols-3">
          <li className="rounded-lg border border-gray-800 bg-black/60 p-3">
            <p className="font-bold text-white">1. Copia el prompt elegido</p>
            <p className="mt-1 text-gray-400">
              Pulsa <span className="text-yellow-300">Copiar Prompt</span> en la tarjeta que corresponda a tu objetivo.
            </p>
          </li>
          <li className="rounded-lg border border-gray-800 bg-black/60 p-3">
            <p className="font-bold text-white">2. Pégalo tal cual en tu IA</p>
            <p className="mt-1 text-gray-400">
              Funciona directo en ChatGPT, Claude o Gemini sin añadir instrucciones extra.
            </p>
          </li>
          <li className="rounded-lg border border-gray-800 bg-black/60 p-3">
            <p className="font-bold text-white">3. Afina el tono si lo necesitas</p>
            <p className="mt-1 text-gray-400">
              Si suena largo o formal, respóndele: «Hazlo más breve, más cercano y natural».
            </p>
          </li>
        </ol>
      </details>

      {/* Tarjetas de prompts */}
      <ul className="grid gap-6 lg:grid-cols-3">
        {renderedPrompts.map(({ prompt: p, segments, plainText }) => {
          const highlighted = selectedGoal === p.id;
          const dimmed = selectedGoal !== null && !highlighted;
          return (
            <li
              key={p.id}
              id={`prompt-${p.id}`}
              tabIndex={-1}
              className={`flex min-w-0 flex-col gap-4 rounded-xl border-2 bg-black p-5 transition-opacity focus:outline-none focus:ring-4 focus:ring-yellow-300 ${
                highlighted
                  ? "border-yellow-300 shadow-[0_0_0_1px_rgba(253,224,71,0.35)]"
                  : "border-white"
              } ${dimmed ? "opacity-60 hover:opacity-100" : ""}`}
            >
              {highlighted ? (
                <span className="self-start rounded-full bg-yellow-300 px-2.5 py-0.5 text-xs font-bold text-black">
                  Recomendado para tu objetivo
                </span>
              ) : null}
              <h3 className="text-lg font-bold text-white lg:min-h-[3.5rem]">{p.title}</h3>
              <p className="text-sm text-gray-300 lg:min-h-[2.75rem]">{p.goal}</p>
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-gray-900 p-3 text-xs text-gray-200">
                {segments.map((seg, i) =>
                  seg.substituted ? (
                    <span key={i} className="rounded bg-emerald-950/40 px-1 text-emerald-300">
                      {seg.text}
                    </span>
                  ) : (
                    seg.text
                  ),
                )}
              </pre>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-400">
                <span>Basado en:</span>
                {p.basedOn.map((id) => {
                  const label = nodeById.get(id)?.name ?? id;
                  return onOpenConcept ? (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onOpenConcept(id)}
                      className="rounded border border-gray-700 px-1.5 py-0.5 text-left text-gray-300 hover:border-yellow-300 hover:text-yellow-300"
                    >
                      {label}
                    </button>
                  ) : (
                    <span key={id}>{label}</span>
                  );
                })}
              </div>
              <div className="mt-auto">
                <CopyButton text={plainText} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
