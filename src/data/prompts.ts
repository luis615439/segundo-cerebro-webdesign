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
  {
    id: "landing-7-bloques-cro",
    title: "Landing page en 7 bloques + CRO sin fricción",
    goal: "Arquitectura persuasiva secuencial de 7 bloques con copy sin marketing fluff, message match por embudo y formulario multipaso de alta confianza.",
    basedOn: [
      "c_estructura_7_bloques_atf",
      "c_eliminacion_fluff_5_segundos",
      "c_personalizacion_dinamica_embudo",
      "c_arquitectura_confianza_formularios"
    ],
    build: (v) => `ROL: Eres un arquitecto de conversión (CRO) y copywriter técnico senior. Este prompt es autónomo: no necesitas más contexto que el siguiente.

CONTEXTO DEL PROYECTO
- Proyecto / Oferta: ${v.proyecto}
- Stack técnico: ${v.stack}
- Objetivo de conversión: ${v.objetivo}

TAREA
Diseña la estructura completa y el copy funcional de una landing page de alta conversión aplicando estrictamente estas reglas:
1. PRUEBA DE LOS 5 SEGUNDOS Y MESSAGE MATCH: redacta 2 variantes de titular H1 (máximo 12 palabras) orientadas a beneficio concreto sin eslóganes abstractos ni marketing fluff: Variante A para tráfico frío/investigación y Variante B para tráfico caliente/decisión.
2. SECUENCIA DE 7 BLOQUES: estructura la página en orden estricto:
   - Bloque 1 (Above the Fold): H1, subtítulo aclaratorio, micro-prueba social junto al CTA y un único CTA primario con micro-copy de acción explícita.
   - Bloque 2 (Problematización): dolor operativo concreto del cliente sin exageraciones.
   - Bloque 3 (Mecanismo Único): cómo funciona la solución en 3 pasos claros.
   - Bloque 4 (Prueba Social Contextual): casos o métricas verificables ligadas al mecanismo (nunca relegadas solo al pie).
   - Bloque 5 (Oferta y Reducción de Riesgo): entregables, garantía o política clara y sellos de confianza.
   - Bloque 6 (FAQ de Objeciones): 4 preguntas reales que frenan el cierre.
   - Bloque 7 (Cierre y Cualificación): formulario o enlace al asistente IA.
3. FORMULARIO DE BAJA FRICCIÓN: diseña el flujo de captura recortado a máximo 4 campos esenciales divididos en 2 pasos con indicador de progreso real (Paso 1 de 2 = 50%), sin pop-ups intrusivos en móvil.
4. IMPLEMENTACIÓN EN ${v.stack}: entrega la estructura de componentes semánticos lista para integrar.

FORMATO DE SALIDA
Secciones numeradas del 1 al 4, con copy listo para producción y bloques de código limpios.

RESTRICCIONES
No inventes métricas, certificaciones ni testimonios falsos. Contraste mínimo 4.5:1, enfoque mobile-first y sin intersticiales bloqueantes. En español.`,
  },
  {
    id: "asistente-ia-guardrails-handoff",
    title: "Asistente IA de cualificación con guardrails y handoff",
    goal: "System prompt determinista (3 variables, cero alucinación de precios, ficha de 4 campos a WhatsApp/CRM) + integración UI con INP < 200 ms.",
    basedOn: [
      "c_filtro_ia_guardrails_handoff",
      "c_presupuesto_inp",
      "c_anclaje_cta"
    ],
    build: (v) => `ROL: Eres un ingeniero de sistemas conversacionales y frontend performance architect. Este prompt es autónomo: no necesitas más contexto que el siguiente.

CONTEXTO DEL PROYECTO
- Proyecto / Negocio: ${v.proyecto}
- Stack técnico: ${v.stack}
- Objetivo de cualificación: ${v.objetivo}

TAREA
Construye tanto la lógica conversacional con guardrails como la especificación de integración en interfaz:
1. SYSTEM PROMPT CON GUARDRAILS ESTRICTOS: redacta las instrucciones exactas del asistente para operar en la ventana crítica de respuesta (< 5 minutos) bajo estas reglas:
   - Declarar de forma transparente que es un asistente virtual al iniciar.
   - Capturar exactamente 3 variables en máximo 3–4 turnos breves: (1) identidad/nombre, (2) necesidad puntual, (3) urgencia o rango de presupuesto.
   - Prohibición absoluta de inventar precios, prometer resultados no garantizados o dar diagnósticos/asesoría compleja.
   - Ante dudas complejas o fuera de alcance, activar escalamiento inmediato a un asesor humano.
2. ESQUEMA DE HANDOFF ESTRUCTURADO (4 CAMPOS): define el payload JSON y la plantilla de resumen de 4 campos (Nombre, Necesidad, Urgencia/Presupuesto, Canal/Siguiente paso) listo para enviar a WhatsApp o CRM.
3. INTEGRACIÓN UI DE BAJA LATENCIA (${v.stack}): escribe el componente wrapper/trigger del widget manteniendo el panel colapsado en los primeros 6 bloques (sin auto-apertura invasiva), con carga diferida (lazy/dynamic import) y animación exclusiva con transform/opacity en CSS para garantizar INP < 200 ms.

FORMATO DE SALIDA
1) System Prompt listo para copiar, 2) Esquema JSON y plantilla de handoff, 3) Código del componente UI en ${v.stack}.

RESTRICCIONES
No simules respuestas exitosas del webhook antes de confirmar el envío real. Sin librerías pesadas de animación. En español.`,
  },
  {
    id: "fabrica-web-golden-starter",
    title: "Fábrica Web: Clonar Golden Starter + 3 Skills",
    goal: "Clonar la plantilla base Next.js + Supabase + IA y construir una landing completa gobernada por tus 3 skills globales.",
    basedOn: ["c_estructura_7_bloques_atf", "c_jsonld_schema_seo", "c_geo_motores_generativos", "c_filtro_ia_guardrails_handoff"],
    build: (v) => "ROL: Eres un Arquitecto Frontend Senior ejecutando nuestra Fábrica Web estandarizada. Este prompt es autónomo.\n\nINFRAESTRUCTURA BASE\n1. Clona /Volumes/IA_LAB_DAT/templates/nextjs-landing-base en /Volumes/IA_LAB_DAT/proyectos/ (sin .git ni node_modules).\n2. Aplica los 3 skills globales en /Volumes/IA_LAB_DAT/skills/ (skill-ui-cro.md, skill-nextjs-rigor.md, skill-ai-guardrails.md).\n\nPROYECTO: " + v.proyecto + " | STACK: " + v.stack + " | OBJETIVO: " + v.objetivo + "\n\nENTREGABLES\n1. 7 bloques CRO en src/app/page.tsx (es-MX).\n2. JSON-LD (Schema.org) SSR + FAQ GEO (<40 palabras, INP <200ms).\n3. Leads Supabase + WhatsApp (notas_handoff) y qualifier (temp 0.2).\n4. npm run build limpio sin errores TS.\n\nRESTRICCIONES: No inventes precios ni métricas. Sin llaves privadas en cliente. En español."
  },
];
