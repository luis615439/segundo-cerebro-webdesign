"use client";

import { useRef, useState, type ReactNode } from "react";

interface TourStep {
  title: string;
  body: readonly string[];
}

const STEPS: readonly TourStep[] = [
  {
    title: "1. Matriz de Intersección y el botón ⇄",
    body: [
      "Elige un Dominio A y un Dominio B: la matriz muestra cada cruce operativo entre ambos, en cualquier dirección.",
      "El botón ⇄ intercambia A y B para ver el cruce desde el otro lado. Cada tarjeta explica el mecanismo y la aplicación operativa lista para usar.",
    ],
  },
  {
    title: "2. Exportación a .md y Ficha PDF",
    body: [
      "«Exportar Síntesis (.md)» descarga los cruces del par elegido como Markdown, ideal para NotebookLM o tus notas.",
      "«Imprimir Ficha (PDF)» abre la impresión solo con el título y las tarjetas; elige «Guardar como PDF» como destino.",
    ],
  },
  {
    title: "3. Explorador y Prompts",
    body: [
      "El Explorador dibuja el grafo por dominios: pasa el cursor o haz clic en un concepto para resaltar sus conexiones y ver su detalle.",
      "En «Prompts Modelo» escribe tu tipo de proyecto, stack técnico y objetivo principal: los prompts se personalizan al instante. Pulsa «Copiar Prompt» y pégalo en tu asistente.",
      "Desde cada tarjeta de la matriz, «⚡ Generar Prompt de este cruce» te lleva al prompt que le corresponde.",
    ],
  },
];

/** Botón «¿Cómo funciona?» y modal de tour en 3 pasos (usa <dialog> nativo: Esc y foco ya vienen resueltos). */
export function TourModal(): ReactNode {
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStep(0);
          dialog.current?.showModal();
        }}
        className="self-start rounded-lg border-2 border-yellow-300 px-4 py-2 text-sm font-semibold text-yellow-300 hover:bg-yellow-300 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        ¿Cómo funciona?
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="tour-title"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(92vw,34rem)] rounded-2xl border-2 border-yellow-300 bg-black p-0 text-white backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-4 p-6">
          <p className="text-xs font-bold uppercase text-yellow-300">
            Paso {step + 1} de {STEPS.length}
          </p>
          <h2 id="tour-title" className="text-xl font-bold">
            {current.title}
          </h2>
          {current.body.map((t) => (
            <p key={t} className="text-gray-300">
              {t}
            </p>
          ))}
          <div className="mt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="text-sm text-gray-400 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-white"
            >
              Cerrar
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep(step - 1)}
                className="rounded-lg border-2 border-gray-500 px-4 py-2 font-semibold enabled:hover:border-yellow-300 disabled:cursor-not-allowed disabled:text-gray-600"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => (last ? dialog.current?.close() : setStep(step + 1))}
                className="rounded-lg bg-yellow-300 px-4 py-2 font-semibold text-black hover:bg-yellow-200"
              >
                {last ? "Entendido" : "Siguiente"}
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
