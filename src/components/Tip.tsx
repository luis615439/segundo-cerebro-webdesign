import type { ReactNode } from "react";

/** Envuelve un botón con un tooltip visible al pasar el cursor o enfocar. El botón debe llevar `aria-describedby={id}`. */
export function Tip(props: { id: string; text: string; children: ReactNode; align?: "center" | "end" }): ReactNode {
  return (
    <span className="group relative flex w-full sm:inline-flex sm:w-auto">
      {props.children}
      <span
        id={props.id}
        role="tooltip"
        className={`pointer-events-none invisible absolute bottom-full z-40 mb-2 w-64 max-w-[calc(100vw-2.5rem)] ${props.align === "end" ? "right-0" : "left-1/2 -translate-x-1/2"} rounded-lg border border-yellow-300 bg-black p-3 text-left text-xs font-normal text-gray-100 opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100`}
      >
        {props.text}
      </span>
    </span>
  );
}
