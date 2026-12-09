"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type CopyState = "idle" | "copied" | "error";

/** Copia `text` al portapapeles y muestra "✓ ¡Copiado al portapapeles!" durante 2 s. Ancho completo en móvil. */
export function CopyButton({ text }: { text: string }): ReactNode {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  const done = state === "copied";
  return (
    <button
      type="button"
      onClick={copy}
      className={`w-full rounded-lg px-4 py-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:py-2 ${
        done ? "bg-green-400 text-black" : "bg-yellow-300 text-black hover:bg-yellow-200"
      }`}
    >
      <span aria-live="polite">
        {done ? "✓ ¡Copiado al portapapeles!" : state === "error" ? "No se pudo copiar" : "⎘ Copiar Prompt"}
      </span>
    </button>
  );
}
