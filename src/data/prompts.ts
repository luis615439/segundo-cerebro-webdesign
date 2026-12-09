/** Datos del usuario que se inyectan en los prompts: [Tipo de Proyecto], [Stack Técnico] y [Objetivo Principal]. */
export interface PromptVars {
  proyecto: string;
  stack: string;
  objetivo: string;
}

/** Prompt modelo: `build` devuelve el texto final con las variables ya dentro. `basedOn` son ids reales de conceptos. */
export interface PromptTemplate {
  id: string;
  title: string;
  goal: string;
  basedOn: readonly string[];
  build: (v: PromptVars) => string;
}

const FALLBACK: PromptVars = { proyecto: "[Tipo de Proyecto]", stack: "[Stack Técnico]", objetivo: "[Objetivo Principal]" };

/** Recorta cada campo y usa un [corchete] visible solo si quedó vacío. */
export function resolveVars(v: PromptVars): PromptVars {
  return {
    proyecto: v.proyecto.trim() || FALLBACK.proyecto,
    stack: v.stack.trim() || FALLBACK.stack,
    objetivo: v.objetivo.trim() || FALLBACK.objetivo,
  };
}

export interface PromptSegment {
  text: string;
  substituted: boolean;
}

const PLACEHOLDER_REGEX =
  /\[(Tipo\s+de\s+Proyecto|Proyecto|Stack\s+T[eé]cnico|Stack|Objetivo\s+Principal|Objetivo|Meta)\]/gi;

function varKeyForToken(token: string): keyof PromptVars {
  const norm = token.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  if (norm.includes("proyecto")) return "proyecto";
  if (norm.includes("stack")) return "stack";
  return "objetivo";
}

/**
 * Interpola en memoria variantes comunes de placeholders (`[Tipo de Proyecto]`, `[Stack]`, `[Objetivo]`, etc.)
 * devolviendo segmentos para resaltar las sustituciones sin mutar la plantilla original.
 */
export function interpolatePromptSegments(template: string, vars: PromptVars): PromptSegment[] {
  const trimmed: PromptVars = {
    proyecto: vars.proyecto.trim(),
    stack: vars.stack.trim(),
    objetivo: vars.objetivo.trim(),
  };
  const segments: PromptSegment[] = [];
  let cursor = 0;
  PLACEHOLDER_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PLACEHOLDER_REGEX.exec(template)) !== null) {
    if (match.index > cursor) {
      segments.push({ text: template.slice(cursor, match.index), substituted: false });
    }
    const key = varKeyForToken(match[1]);
    const replacement = trimmed[key];
    if (replacement) {
      segments.push({ text: replacement, substituted: true });
    } else {
      segments.push({ text: match[0], substituted: false });
    }
    cursor = match.index + match[0].length;
  }
  if (cursor < template.length) {
    segments.push({ text: template.slice(cursor), substituted: false });
  }
  return segments;
}

/** Devuelve el texto plano ya interpolado con las variables del usuario. */
export function interpolatePrompt(template: string, vars: PromptVars): string {
  return interpolatePromptSegments(template, vars)
    .map((s) => s.text)
    .join("");
}

export const PROMPTS: readonly PromptTemplate[] = [
  {
    id: "sistema-tipografico-espaciado",
    title: "Sistema tipográfico y de espaciado",
    goal: "Escala modular 1.25 y retícula 4/8pt convertidas en tokens listos para tu stack, con jerarquía visual hasta el CTA.",
    basedOn: ["c_escala_modular", "c_espaciado_relativo", "c_anclaje_cta"],
    build: (v) => `ROL: Eres un diseñador UI senior y design engineer. Este prompt es autónomo: no necesitas más contexto que el siguiente.

CONTEXTO
- Tipo de proyecto: ${v.proyecto}.
- Stack técnico: ${v.stack}.
- Objetivo principal: ${v.objetivo}.

TAREA
Entrégame, en este orden:
1. ESCALA TIPOGRÁFICA MODULAR (Major Third, razón 1.25): base de 16px; tamaños para caption, body, h4, h3, h2, h1 y display, cada uno con su altura de línea y su tracking (los títulos grandes con tracking ligeramente negativo). Muestra el cálculo de cada paso.
2. RETÍCULA DE ESPACIADO 4/8pt: una tabla de espaciados (múltiplos de 4px y 8px) con el uso de cada uno. Aplica la proximidad de Gestalt: el espacio dentro de un grupo debe ser siempre menor que el espacio entre grupos.
3. TOKENS EN CÓDIGO: implementa los dos sistemas anteriores como tokens reales para ${v.stack} (variables CSS, configuración del tema o el mecanismo que use ese stack). El código debe poder pegarse y funcionar.
4. PRIMERA PANTALLA: maqueta en código la primera pantalla de ${v.proyecto} usando solo esos tokens, de modo que la jerarquía conduzca la vista hasta la acción principal que sirve a este objetivo: ${v.objetivo}.
5. CHECKLIST de 5 puntos para verificar que nadie rompa el sistema (valores fuera de escala, espaciados arbitrarios, contraste, etc.).

FORMATO DE SALIDA
Secciones numeradas igual que arriba, con el código en bloques y sin explicaciones de relleno.

RESTRICCIONES
Texto normal con contraste mínimo 4.5:1. No inventes métricas ni resultados. Todos los valores deben salir de la escala o de la retícula. En español.`,
  },
  {
    id: "pantalla-conversion-sin-friccion",
    title: "Pantalla de conversión sin fricción",
    goal: "Una sola acción dominante, prueba social junto al punto de duda y complejidad revelada por pasos.",
    basedOn: ["c_ley_de_hick", "c_anclaje_cta", "c_prueba_social_contextual", "c_revelacion_progresiva"],
    build: (v) => `ROL: Eres un especialista en CRO y arquitectura de información. Este prompt es autónomo: no necesitas más contexto que el siguiente.

CONTEXTO
- Tipo de proyecto: ${v.proyecto}.
- Stack técnico: ${v.stack}.
- Objetivo principal (la acción que debe completar el visitante): ${v.objetivo}.

TAREA
Entrégame, en este orden:
1. AUDITORÍA DE DECISIÓN (Ley de Hick): enumera las acciones que suelen competir en la primera pantalla de ${v.proyecto} y decide cuáles se eliminan, cuáles pasan a un enlace de texto plano sin fondo y cuál queda como acción única.
2. ACCIÓN PRINCIPAL: 3 variantes de texto para el botón, orientadas al valor y no a la mecánica ("Reservar mi cita" mejor que "Enviar"), y las reglas visuales de su dominancia: color, tamaño y espacio libre alrededor, sin distracciones periféricas.
3. PRUEBA SOCIAL CONTEXTUAL: qué elemento real (testimonio específico, métrica verificable o sello) va pegado al botón, a no más de 12px, y cómo se redacta. Si no tengo uno real, dame una plantilla marcada claramente como ejemplo.
4. REVELACIÓN PROGRESIVA: qué contenido o campos se posponen hasta que el usuario los necesite. Si hay un formulario, conviértelo en pasos cortos, empezando por el dato menos intrusivo.
5. IMPLEMENTACIÓN: el bloque principal (título, botón, prueba social) en código para ${v.stack}.
6. HIPÓTESIS DE PRUEBA A/B: la variante, la métrica a medir y el criterio para decidir. No prometas cifras de mejora.

FORMATO DE SALIDA
Secciones numeradas igual que arriba. El código en bloques.

RESTRICCIONES
Sin patrones oscuros ni urgencia falsa. Testimonios y cifras reales o marcados como ejemplo. El botón debe cumplir contraste 4.5:1 y tener foco visible. En español.`,
  },
  {
    id: "microinteracciones-rendimiento",
    title: "Microinteracciones, estados optimistas y rendimiento",
    goal: "Respuesta inmediata al toque, movimiento con desaceleración natural y un presupuesto de Core Web Vitals accesible.",
    basedOn: ["c_estados_optimistas", "c_curvas_bezier", "c_core_web_vitals", "c_accesibilidad_wcag"],
    build: (v) => `ROL: Eres un ingeniero frontend especialista en motion, rendimiento y accesibilidad. Este prompt es autónomo: no necesitas más contexto que el siguiente.

CONTEXTO
- Tipo de proyecto: ${v.proyecto}.
- Stack técnico: ${v.stack}.
- Objetivo principal: ${v.objetivo}.

TAREA
Entrégame, en este orden:
1. ESTADO OPTIMISTA de la acción principal: los estados reposo, pendiente, éxito y error. La interfaz debe reaccionar al instante al toque, sin esperar al servidor, y revertir con un mensaje claro si la acción falla. Código para ${v.stack}.
2. MOVIMIENTO: una tabla de transiciones (aparición, desaparición, desplegar y confirmar) con duración y curva. Usa desaceleración natural, por ejemplo cubic-bezier(0.16, 1, 0.3, 1) de 250 a 300ms para entradas, y salidas más cortas. Anima solo transform y opacity.
3. PRESUPUESTO DE RENDIMIENTO: objetivos de LCP, INP y CLS (los umbrales «buenos» de Core Web Vitals) y qué hacer en ${v.proyecto} para cumplirlos: reservar el espacio del botón principal para evitar saltos de layout y no bloquear el hilo principal en los handlers.
4. ACCESIBILIDAD: respeto de prefers-reduced-motion, foco visible, anuncio de estados con aria-live y contraste mínimo 4.5:1.
5. MEDICIÓN: cómo verificar cada punto (Lighthouse, DevTools Performance, web-vitals) y qué resultado confirma que el objetivo "${v.objetivo}" no se ve afectado.

FORMATO DE SALIDA
Secciones numeradas igual que arriba. El código en bloques.

RESTRICCIONES
No inventes mediciones: di cómo medirlas. Ninguna animación puede ser necesaria para entender la interfaz. En español.`,
  },
];
