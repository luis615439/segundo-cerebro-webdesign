# Segundo Cerebro Interdisciplinario — Compendio

- **Generado:** 2026-12-10
- **Versión del dataset:** 1.2.0 (actualizado 2026-12-11)
- **Total de nodos:** 24
- **Total de aristas:** 30
- **Dominios (5):** Arquitectura de Información (6), Diseño Visual & UI (4), Ingeniería Frontend (6), Microinteracciones & Motion (4), CRO & Conversión (4)

---

## Índice por dominios

### Arquitectura de Información (6 conceptos)

#### Ley de Hick-Hyman (Carga Decisional en Interfaces)
- **Resumen:** El tiempo y esfuerzo cognitivo requeridos para tomar una decisión aumentan logarítmicamente con el número y complejidad de opciones.
- **Mecanismo:** Demasiadas opciones simultáneas saturan la memoria de trabajo y disparan la parálisis por análisis, elevando la tasa de rebote.
- **Etiquetas:** #cognicion #ia #decision #friccion
- **Fuentes formales:**

#### Revelación Progresiva de Complejidad
- **Resumen:** Técnica de interacción que posterga la visualización de opciones avanzadas o datos densos hasta que el usuario los necesita explícitamente.
- **Mecanismo:** Reduce la sobrecarga perceptual en el primer contacto manteniendo una interfaz despejada para el 80% de los casos de uso comunes.
- **Etiquetas:** #ia #interaccion #flujos #claridad
- **Fuentes formales:**

#### Estructura Persuasiva en 7 Bloques y Prioridad Above the Fold
- **Resumen:** El visitante escanea la página buscando qué resuelve la oferta y por qué confiar antes de decidir invertir tiempo en hacer scroll. Estructura la página en 7 bloques secuenciales: 1) Hero (PUV, prueba social y CTA sobre el primer pliegue), 2) Problematización, 3) Mecanismo Único, 4) Prueba Social contextual, 5) Oferta y reducción de riesgo, 6) FAQ de objeciones, y 7) Asistente IA con handoff.
- **Mecanismo:** Secuenciación progresiva de claridad, evidencia y reducción de riesgo anclada desde el primer pliegue. Límite ético: no aislar la prueba social al final de la página ni desplazar el CTA primario fuera del primer pliegue por exceso de texto introductorio.
- **Etiquetas:** #ia #arquitectura #hero #landing #conversion
- **Fuentes formales:**
  - 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA (01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada, relevancia 5/5)

#### Eliminación de Marketing Fluff y Prueba de los 5 Segundos
- **Resumen:** Los usuarios rechazan el texto publicitario vacío y los eslóganes abstractos que elevan la carga cognitiva al impedir entender la propuesta de valor. Se redactan titulares orientados al beneficio concreto y se valida cada landing mediante una Prueba de los 5 Segundos verificando que un usuario comprende qué se ofrece en ≤ 5 s.
- **Mecanismo:** Compresión semántica del mensaje principal para maximizar la comprensión inmediata en el primer escaneo. Límite ético: no simplificar en exceso omitiendo condiciones críticas del servicio cuando se trata de ofertas B2B o procedimientos médicos/estéticos de alto ticket.
- **Etiquetas:** #ia #copywriting #claridad #prueba_5s #cognicion
- **Fuentes formales:**
  - 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals (02_Estandares_Industria_UX_Conversion_y_Web_Vitals, relevancia 5/5)

#### Personalización Dinámica por Fuente de Tráfico y Etapa del Embudo
- **Resumen:** Adaptación del mensaje principal y los entregables según el canal de origen y la fase de compra (atendiendo a ~86% de compradores B2B), alineando el titular con el anuncio y diferenciando recursos técnicos en investigación frente a ofertas en decisión.
- **Mecanismo:** Continuidad semántica (message match) entre estímulo y primer pliegue con segmentación por intención. Límite ético: no alterar precios base de forma opaca según el canal.
- **Etiquetas:** #ia #embudo #personalizacion #message_match #b2b
- **Fuentes formales:**
  - 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA (DIRECCION_SITIOS_PREMIUM, relevancia 5/5)

#### GEO (Generative Engine Optimization)
- **Resumen:** Estructuración de respuestas citables, entidades verificables y bloques FAQ con datos duros para que LLMs y buscadores generativos recomienden la marca como fuente primaria.
- **Mecanismo:** Los motores generativos priorizan fragmentos con alta densidad factual (métricas, ubicación exacta, alcance y diferenciadores claros) respaldados por marcado semántico limpio.
- **Etiquetas:** #geo #seo-ia #entidades #faq
- **Fuentes formales:**

### Diseño Visual & UI (4 conceptos)

#### Escala Tipográfica Modular (Major Third / 1.25)
- **Resumen:** Sistema de proporciones matemáticas fijas que regula el salto armónico entre títulos, cuerpo de texto y notas auxiliares.
- **Mecanismo:** El contraste predecible de tamaño y altura de línea guía el escaneo visual rápido sin forzar la lectura secuencial de todo el DOM.
- **Etiquetas:** #tipografia #ui #composicion #jerarquia
- **Fuentes formales:**

#### Microespaciado Proporcional y Regla del 4/8pt
- **Resumen:** Retícula matemática estricta basada en múltiplos de 4px u 8px para márgenes, paddings y distancias entre elementos.
- **Mecanismo:** Aplica el principio de proximidad de Gestalt: elementos visualmente cercanos se interpretan como funcionalmente agrupados.
- **Etiquetas:** #grid #layout #gestalt #espaciado
- **Fuentes formales:**

#### Estabilidad Visual Estricta (CLS < 0.1)
- **Resumen:** Los desplazamientos inesperados de botones o bloques de texto mientras cargan imágenes o fuentes provocan clics erróneos y desconfianza. Se mantiene el Cumulative Layout Shift en CLS < 0.1 reservando dimensiones explícitas (width/height o aspect-ratio) para imágenes, iframes y widgets dinámicos.
- **Mecanismo:** Reserva geométrica previa del espacio en el flujo del documento para estabilizar el layout durante la carga progresiva de activos. Límite ético: no inyectar banners superiores, avisos de cookies ni widgets de chat sobre el flujo del documento sin espacio reservado previo.
- **Etiquetas:** #ui #cls #layout #web_vitals #estabilidad
- **Fuentes formales:**
  - 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals (02_Estandares_Industria_UX_Conversion_y_Web_Vitals, relevancia 5/5)

#### Bloqueo de Intersticiales Intrusivos y Progresión Visual
- **Resumen:** Las ventanas emergentes en pantallas pequeñas bloquean la lectura y generan frustración inmediata, mientras que los indicadores de avance reducen la ansiedad en formularios. Se eliminan pop-ups intrusivos en vistas móviles y se incorporan barras o pasos visibles de progreso en flujos de captura de más de dos etapas.
- **Mecanismo:** Preservación del foco visual sin interrupciones modales en pantallas pequeñas combinada con retroalimentación clara de avance en flujos multipaso. Límite ético: no utilizar modales de salida agresivos ni contadores regresivos falsos que interrumpan la navegación natural en móvil.
- **Etiquetas:** #ui #movil #formularios #progreso #ux
- **Fuentes formales:**
  - Ecommerce y CRO - BTODigital — BTODigital (Ecommerce y CRO - BTODigital, relevancia 5/5)

### Ingeniería Frontend (6 conceptos)

#### Optimización de Core Web Vitals (LCP & INP)
- **Resumen:** Métricas clave de rendimiento que miden la velocidad del elemento visible principal (LCP) y la capacidad de respuesta a la interacción (INP).
- **Mecanismo:** La latencia técnica rompe el estado de flujo. Retrasos superiores a 200ms en interacción generan desconfianza inmediata en el usuario.
- **Etiquetas:** #rendimiento #nextjs #frontend #velocidad
- **Fuentes formales:**

#### Contraste Perceptual y Accesibilidad Semántica (WCAG AA)
- **Resumen:** Cumplimiento de estándares de contraste lumínico (mínimo 4.5:1 para texto normal) y atributos ARIA / foco visual navegable.
- **Mecanismo:** Garantiza legibilidad en condiciones adversas de iluminación y compatibilidad con tecnologías de asistencia mediante DOM estructurado.
- **Etiquetas:** #accesibilidad #a11y #contraste #semantica
- **Fuentes formales:**

#### Umbral de Renderizado Principal (LCP) para Tráfico Pagado
- **Resumen:** Los visitantes provenientes de campañas pagadas abandonan de inmediato si el contenido principal tarda en aparecer, disparando el rebote. Exige cumplir LCP < 2.5 s como estándar de industria y fijar < 2 s como meta operativa estricta en móvil priorizando la carga del titular e imagen del hero.
- **Mecanismo:** Priorización crítica de los recursos del primer pliegue (preload, fetchPriority='high' y CSS crítico inline) para pintar el hero en < 2 s en móvil. Límite ético: nunca aplicar carga diferida (loading='lazy') al elemento principal del primer pliegue (above the fold), ya que retrasa el LCP.
- **Etiquetas:** #frontend #lcp #web_vitals #rendimiento #hero
- **Fuentes formales:**
  - 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals (02_Estandares_Industria_UX_Conversion_y_Web_Vitals, relevancia 5/5)

#### Auditoría Mínima de Rendimiento Móvil en Lighthouse
- **Resumen:** La calidad técnica del bundle frontend condiciona directamente la retención de visitantes y la viabilidad comercial del proyecto. Se exige como criterio obligatorio de entrega un puntaje > 85 en Lighthouse móvil junto con verificación responsive en móvil, tablet y escritorio antes de pasar a producción.
- **Mecanismo:** Puerta de calidad técnica automatizada bajo emulación móvil (CPU y red limitadas) antes de cada despliegue. Límite ético: no aprobar despliegues evaluados únicamente en escritorio o red local de fibra; auditar siempre bajo perfil móvil.
- **Etiquetas:** #frontend #lighthouse #qa #responsive #movil
- **Fuentes formales:**
  - 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA (01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada, relevancia 5/5)

#### Compresión de Activos, CDN y Prioridad Mobile-First
- **Resumen:** Con más del 60% del tráfico web originado en smartphones, los activos sin comprimir y servidores sin distribución global destruyen la conversión. Requiere servir imágenes en formatos modernos comprimidos (WebP/AVIF), minificar scripts, distribuir mediante CDN y maquetar bajo enfoque mobile-first.
- **Mecanismo:** Reducción del peso transferido en red mediante codificación WebP/AVIF, caché perimetral en CDN y hojas de estilo mobile-first. Límite ético: no sobrecomprimir fotografías de producto o prueba visual al punto de generar artefactos visibles que deterioren la percepción de marca.
- **Etiquetas:** #frontend #cdn #imagenes #mobile_first #velocidad
- **Fuentes formales:**
  - Ecommerce y CRO - BTODigital — BTODigital (Ecommerce y CRO - BTODigital, relevancia 5/5)

#### Datos Estructurados JSON-LD (Schema.org)
- **Resumen:** Inyección de entidades semánticas (LocalBusiness, Course, FAQPage, Service) en script application/ld+json dentro del Server Component para indexación determinista sin penalizar el hilo principal.
- **Mecanismo:** Los rastreadores parsean el grafo JSON-LD directamente del HTML prerenderizado en SSR/SSG, vinculando ubicación física, oferta, precios verificables y preguntas frecuentes.
- **Etiquetas:** #seo-tecnico #json-ld #schema #ssr
- **Fuentes formales:**

### Microinteracciones & Motion (4 conceptos)

#### Estados Optimistas en Interfaces Asíncronas
- **Resumen:** Actualización inmediata de la interfaz simulando éxito en la acción antes de que el servidor devuelva la respuesta definitiva.
- **Mecanismo:** Neutraliza la fricción temporal percibida mediante retroalimentación táctil instantánea, evitando bloqueos en la navegación.
- **Etiquetas:** #motion #react #ux #latencia
- **Fuentes formales:**

#### Física Natural y Curvas Bézier (Easing Functions)
- **Resumen:** Curvas de aceleración y desaceleración que imitan el comportamiento de masa y gravedad en el mundo físico.
- **Mecanismo:** El ojo rechaza transiciones mecánicas lineales. Una desaceleración progresiva (cubic-bezier) indica visualmente el punto de parada sin fatiga.
- **Etiquetas:** #motion #animacion #transiciones #css
- **Fuentes formales:**

#### Presupuesto de Latencia en Respuesta Interactiva (INP)
- **Resumen:** El retraso perceptible entre una acción táctil o clic y la respuesta visual rompe la sensación de control y provoca clics repetidos o abandono. Se resuelve garantizando un Interaction to Next Paint (INP < 200 ms) al pulsar botones, desplegar menús o abrir el asistente de IA mediante transiciones CSS ligeras sin bloquear el hilo principal.
- **Mecanismo:** Presupuesto estricto de respuesta interactiva (< 200 ms) ejecutado sobre propiedades CSS compuestas en GPU sin bloqueo del hilo principal. Límite ético: no simular estados completados en la interfaz antes de validar la respuesta real del servidor o del script.
- **Etiquetas:** #motion #inp #web_vitals #latencia #css
- **Fuentes formales:**
  - 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals (02_Estandares_Industria_UX_Conversion_y_Web_Vitals, relevancia 5/5)

#### Exclusión de Renderizado 3D Pesado en Pymes
- **Resumen:** Las librerías gráficas complejas (WebGL/Three.js) introducen fragilidad técnica y penalizan el rendimiento en dispositivos móviles de gama media. Se prohíbe WebGL o Three.js pesado en sitios comerciales de pymes, usando únicamente microinteracciones limpias con CSS y Tailwind sobre Next.js manteniendo la carga móvil por debajo de 2 s.
- **Mecanismo:** Contención de complejidad gráfica en el bundle cliente para preservar FPS estables y tiempos de carga móviles < 2 s. Límite ético: no incorporar animaciones decorativas continuas si degradan el puntaje de rendimiento móvil por debajo de 85 en Lighthouse.
- **Etiquetas:** #motion #rendimiento #nextjs #tailwind #movil
- **Fuentes formales:**
  - 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA (01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada, relevancia 5/5)

### CRO & Conversión (4 conceptos)

#### Anclaje de Call to Action y Reducción de Fricción
- **Resumen:** Diseño del elemento transaccional primario con dominancia cromática, texto orientado a valor y ausencia de distracciones periféricas.
- **Mecanismo:** La saliencia perceptual orienta el escaneo involuntario directamente hacia el siguiente paso lógico sin requerir deliberación.
- **Etiquetas:** #cro #conversion #cta #botones
- **Fuentes formales:**

#### Prueba Social Integrada y Validación en el Flujo
- **Resumen:** Inserción de testimonios específicos, métricas cuantitativas o sellos de certificación inmediatamente adyacentes al punto de fricción.
- **Mecanismo:** Desactiva la duda sobre el riesgo financiero o de tiempo en el instante exacto en que la interfaz solicita un compromiso del usuario.
- **Etiquetas:** #cro #sesgos #confianza #conversion
- **Fuentes formales:**

#### Arquitectura de Confianza y Formularios Multipaso de Baja Fricción
- **Resumen:** Recorte de campos iniciales (de ~8 a 4: correo, empresa y puesto), descomposición en pasos, acceso en 1 clic (Google/LinkedIn) y señales verificables de seguridad SSL, métodos de pago y política de devoluciones.
- **Mecanismo:** Disminución de carga de esfuerzo y mitigación del riesgo transaccional en el cierre. Límite ético: no pedir datos sensibles en el paso 1 ni mostrar sellos inexistentes.
- **Etiquetas:** #cro #formularios #confianza #friccion #checkout
- **Fuentes formales:**
  - Ecommerce y CRO - BTODigital — BTODigital (DIRECCION_SITIOS_PREMIUM, relevancia 5/5)

#### Filtro Conversacional IA con Guardrails y Handoff Estructurado
- **Resumen:** Asistente acotado a cualificar prospectos en la ventana crítica (< 5 min), capturando 3 variables (identidad, necesidad y urgencia/presupuesto) sin inventar precios y emitiendo una ficha de 4 campos hacia WhatsApp o CRM.
- **Mecanismo:** Captura conversacional de baja latencia con extracción determinista y escalamiento humano. Límite ético: declarar su naturaleza automatizada, prohibir cotizaciones alucinadas y derivar dudas complejas.
- **Etiquetas:** #cro #ia_conversacional #guardrails #whatsapp #crm
- **Fuentes formales:**
  - 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA (DIRECCION_SITIOS_PREMIUM, relevancia 5/5)

---

## Matriz operativa completa

### Arquitectura de Información (intradominio) — 3 cruces

#### Revelación Progresiva de Complejidad → Ley de Hick-Hyman (Carga Decisional en Interfaces)
- **Relación:** Amplificación
- **Mecanismo:** Segmentar procesos extensos en pasos condicionales divide una decisión compleja en micro-acuerdos cognitivamente triviales.
- **Aplicación Operativa:**
  > En formularios de captación o cotización, sustituye la vista única de 10 campos por un wizard de 3 pasos: el primer paso solicita únicamente el dato menos intrusivo para generar impulso de consistencia.
- **Fuentes de Respaldo:** 

---

#### Eliminación de Marketing Fluff y Prueba de los 5 Segundos → Ley de Hick-Hyman (Carga Decisional en Interfaces)
- **Relación:** Fundamento psicológico
- **Mecanismo:** Los eslóganes abstractos y el exceso de texto promocional multiplican las interpretaciones posibles, elevando la carga decisional antes de que el usuario siquiera identifique el botón principal.
- **Aplicación Operativa:**
  > Sustituye encabezados genéricos por una fórmula directa de beneficio + audiencia en máximo 10–12 palabras, dejando solo un CTA primario claro y detallando condiciones técnicas críticas en el bloque de oferta o FAQ.
- **Fuentes de Respaldo:** 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---

#### Personalización Dinámica por Fuente de Tráfico y Etapa del Embudo → Eliminación de Marketing Fluff y Prueba de los 5 Segundos
- **Relación:** Amplificación
- **Mecanismo:** Cuando el titular del primer pliegue repite la promesa y terminología del anuncio de origen, el usuario confirma relevancia al instante sin esfuerzo interpretativo.
- **Aplicación Operativa:**
  > Configura variantes de H1 mediante parámetros UTM o rutas dedicadas para reflejar la intención exacta de campaña (investigación vs. cotización) y validar la Prueba de los 5 Segundos.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA; 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---


### Arquitectura de Información ↔ Diseño Visual & UI — 2 cruces

#### Estructura Persuasiva en 7 Bloques y Prioridad Above the Fold → Microespaciado Proporcional y Regla del 4/8pt
- **Relación:** Mecánica operativa
- **Mecanismo:** La secuencia persuasiva en 7 bloques solo se escanea con fluidez cuando cada sección mantiene ritmo vertical y agrupamiento espacial predecible bajo la retícula 4/8pt.
- **Aplicación Operativa:**
  > Aplica separación consistente de 64px–96px entre los 7 bloques principales y 16px–24px dentro de cada bloque para que el Hero mantenga PUV, prueba social y CTA visibles en el primer pliegue sin amontonamiento.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA

---

#### Bloqueo de Intersticiales Intrusivos y Progresión Visual → Revelación Progresiva de Complejidad
- **Relación:** Amplificación
- **Mecanismo:** Combinar la ausencia de pop-ups invasivos con formularios progresivos con indicador de pasos reduce la fricción perceptual y aumenta la tasa de finalización en móvil.
- **Aplicación Operativa:**
  > Divide cualquier captura de más de dos datos en un flujo embebido de 2 a 3 etapas con barra de progreso visible ('Paso 1 de 3'), evitando modales sorpresa o contadores falsos.
- **Fuentes de Respaldo:** Ecommerce y CRO - BTODigital — BTODigital

---


### Arquitectura de Información ↔ Ingeniería Frontend — 2 cruces

#### Umbral de Renderizado Principal (LCP) para Tráfico Pagado → Eliminación de Marketing Fluff y Prueba de los 5 Segundos
- **Relación:** Fundamento psicológico
- **Mecanismo:** La ventana cognitiva de 5 segundos comienza en cuanto el usuario pulsa el anuncio; si el LCP consume más de 2 segundos en móvil, consume casi la mitad del tiempo disponible para comprender la propuesta de valor antes del rebote.
- **Aplicación Operativa:**
  > Prioriza el renderizado del H1 orientado a beneficio y la imagen del hero con carga inmediata (sin loading='lazy') para que el visitante lea la propuesta completa antes del segundo 2 y supere la Prueba de los 5 Segundos.
- **Fuentes de Respaldo:** 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---

#### Datos Estructurados JSON-LD (Schema.org) → Estructura Persuasiva en 7 Bloques y Prioridad Above the Fold
- **Relación:** Mecánica operativa
- **Mecanismo:** El marcado JSON-LD traduce la jerarquía visual de los 7 bloques CRO en un grafo legible por máquinas sin añadir peso visual ni JS al cliente.
- **Aplicación Operativa:**
  > Genera el objeto JSON-LD directamente desde las mismas constantes de datos que alimentan el Hero, los entregables y las preguntas frecuentes de la landing.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA

---


### Arquitectura de Información ↔ Microinteracciones & Motion — 1 cruce

#### Física Natural y Curvas Bézier (Easing Functions) → Revelación Progresiva de Complejidad
- **Relación:** Amplificación
- **Mecanismo:** Una transición con desaceleración natural ayuda al sistema visual a seguir la aparición de nuevo contenido sin perder la orientación espacial en la pantalla.
- **Aplicación Operativa:**
  > Al desplegar acordeones o menús secundarios, usa una curva de entrada tipo 'cubic-bezier(0.16, 1, 0.3, 1)' con duración de 250ms a 300ms, evitando saltos bruscos de scroll.
- **Fuentes de Respaldo:** 

---


### Arquitectura de Información ↔ CRO & Conversión — 5 cruces

#### Ley de Hick-Hyman (Carga Decisional en Interfaces) → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Mecánica operativa
- **Mecanismo:** Limitar el viewport a una única acción principal previene la indecisión provocada por la competencia visual entre enlaces secundarios.
- **Aplicación Operativa:**
  > En la primera pantalla (above the fold), elimina botones secundarios de contorno similar; si requieres un enlace alternativo, dale estilo de texto plano sin fondo para que no compita en luminancia con el botón principal.
- **Fuentes de Respaldo:** 

---

#### Estructura Persuasiva en 7 Bloques y Prioridad Above the Fold → Prueba Social Integrada y Validación en el Flujo
- **Relación:** Amplificación
- **Mecanismo:** Integrar prueba social desde el Bloque 1 (Hero) y reforzarla en el Bloque 4 reduce la desconfianza temprana mucho más que relegar testimonios al pie de página.
- **Aplicación Operativa:**
  > Coloca un indicador breve de validación (calificación, casos reales o clientes atendidos) inmediatamente junto al CTA del Hero y reserva el Bloque 4 para testimonios específicos ligados al mecanismo único.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA

---

#### Arquitectura de Confianza y Formularios Multipaso de Baja Fricción → Revelación Progresiva de Complejidad
- **Relación:** Mecánica operativa
- **Mecanismo:** Dividir un formulario largo en etapas breves con indicador de avance reduce la resistencia inicial y aprovecha el compromiso progresivo.
- **Aplicación Operativa:**
  > Limita el primer paso a máximo 2–3 campos de baja fricción (correo y empresa) o acceso en 1 clic, dejando los detalles operativos para el paso 2 con barra de progreso visible.
- **Fuentes de Respaldo:** Ecommerce y CRO - BTODigital — BTODigital

---

#### Filtro Conversacional IA con Guardrails y Handoff Estructurado → Estructura Persuasiva en 7 Bloques y Prioridad Above the Fold
- **Relación:** Mecánica operativa
- **Mecanismo:** Ubicar el asistente de cualificación como Bloque 7 y acceso secundario tras propuesta, mecanismo, prueba social y FAQ evita interrumpir sin contexto.
- **Aplicación Operativa:**
  > Mantén el widget colapsado en los primeros 6 bloques sin auto-apertura invasiva y actívalo en el Bloque 7 o al pulsar el CTA de consulta rápida.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA

---

#### GEO (Generative Engine Optimization) → Prueba Social Integrada y Validación en el Flujo
- **Relación:** Amplificación
- **Mecanismo:** Las métricas reales y credenciales verificables ancladas en la landing sirven simultáneamente como prueba social humana y como evidencia factual citable por LLMs.
- **Aplicación Operativa:**
  > Expresa siempre cifras comprobables (años de trayectoria, clientes atendidos, ubicación exacta) en texto HTML plano y en propiedades JSON-LD.
- **Fuentes de Respaldo:** 

---


### Diseño Visual & UI (intradominio) — 1 cruce

#### Estabilidad Visual Estricta (CLS < 0.1) → Escala Tipográfica Modular (Major Third / 1.25)
- **Relación:** Mecánica operativa
- **Mecanismo:** El intercambio tardío de tipografías web con métricas distintas provoca reflujos de línea en titulares grandes y dispara el CLS en el primer pliegue.
- **Aplicación Operativa:**
  > Carga las fuentes de la escala modular con next/font (ajuste automático de métricas de respaldo y font-display: swap) para que los H1 y subtítulos no cambien de altura al renderizar.
- **Fuentes de Respaldo:** 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---


### Diseño Visual & UI ↔ Microinteracciones & Motion — 1 cruce

#### Presupuesto de Latencia en Respuesta Interactiva (INP) → Bloqueo de Intersticiales Intrusivos y Progresión Visual
- **Relación:** Mecánica operativa
- **Mecanismo:** Los pop-ups pesados y scripts de modales intrusivos bloquean el hilo principal en smartphones y disparan el INP por encima de 200 ms justo cuando el usuario intenta interactuar con el formulario.
- **Aplicación Operativa:**
  > Elimina intersticiales de terceros en móvil y sustituye los flujos largos por pasos con barra de progreso ligera animada exclusivamente con transform/opacity en CSS para mantener INP < 200 ms.
- **Fuentes de Respaldo:** 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals; Ecommerce y CRO - BTODigital — BTODigital

---


### Diseño Visual & UI ↔ CRO & Conversión — 4 cruces

#### Escala Tipográfica Modular (Major Third / 1.25) → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Fundamento psicológico
- **Mecanismo:** Una proporción tipográfica estricta crea un gradiente de peso que desemboca naturalmente en el componente de conversión, evitando la dispersión atencional.
- **Aplicación Operativa:**
  > Configura un H1 en escala 1.25 con tracking negativo (-0.02em), mantén el subtítulo al 60% de ese tamaño y ubica el botón primario respetando un espacio de 24px, garantizando que el CTA sea el tercer foco visual predecible.
- **Fuentes de Respaldo:** 

---

#### Microespaciado Proporcional y Regla del 4/8pt → Prueba Social Integrada y Validación en el Flujo
- **Relación:** Mecánica operativa
- **Mecanismo:** El agrupamiento espacial estricto hace que el usuario asocie la prueba social directamente con la acción que está a punto de realizar, transfiriendo confianza sin interrumpir la lectura.
- **Aplicación Operativa:**
  > Coloca las insignias de validación o la métrica de éxito a una distancia vertical no mayor a 12px por debajo del botón de acción (usando un gap de 8px o 12px), asegurando que ambas partes se perciban como un solo bloque funcional.
- **Fuentes de Respaldo:** 

---

#### Estabilidad Visual Estricta (CLS < 0.1) → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Advertencia ética
- **Mecanismo:** Cuando banners dinámicos o imágenes sin dimensiones empujan el CTA hacia abajo justo al intentar pulsar, se producen clics accidentales que destruyen la confianza y se perciben como patrones engañosos.
- **Aplicación Operativa:**
  > Define width/height o aspect-ratio explícitos en el hero y reserva altura fija para avisos de cookies o widgets de chat para garantizar CLS < 0.1 alrededor del CTA primario.
- **Fuentes de Respaldo:** 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---

#### Arquitectura de Confianza y Formularios Multipaso de Baja Fricción → Bloqueo de Intersticiales Intrusivos y Progresión Visual
- **Relación:** Advertencia ética
- **Mecanismo:** Mostrar indicadores reales de avance acelera el cierre, pero usar barras manipuladas (que arrancan en 80% falso) o pop-ups agresivos erosiona la credibilidad.
- **Aplicación Operativa:**
  > Calcula el porcentaje de progreso estrictamente sobre los pasos reales (ej. Paso 1 de 2 = 50%) y evita modales bloqueantes en móvil.
- **Fuentes de Respaldo:** Ecommerce y CRO - BTODigital — BTODigital

---


### Ingeniería Frontend (intradominio) — 2 cruces

#### Compresión de Activos, CDN y Prioridad Mobile-First → Umbral de Renderizado Principal (LCP) para Tráfico Pagado
- **Relación:** Amplificación
- **Mecanismo:** Servir activos WebP/AVIF desde nodos CDN cercanos bajo una base mobile-first reduce drásticamente el tiempo de descarga del recurso principal y facilita cumplir LCP < 2 s en redes celulares.
- **Aplicación Operativa:**
  > Convierte la imagen del hero a AVIF/WebP con tamaños responsivos (srcset), distribúyela vía CDN y minifica scripts de terceros para mantener el LCP móvil por debajo de 2 segundos sin artefactos visuales.
- **Fuentes de Respaldo:** Ecommerce y CRO - BTODigital — BTODigital; 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---

#### Datos Estructurados JSON-LD (Schema.org) → Optimización de Core Web Vitals (LCP & INP)
- **Relación:** Mecánica operativa
- **Mecanismo:** Renderizar JSON-LD en el servidor evita scripts de terceros de SEO en el cliente, manteniendo intacto el presupuesto de LCP e INP.
- **Aplicación Operativa:**
  > Inserta <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /> en un Server Component puro.
- **Fuentes de Respaldo:** 

---


### Ingeniería Frontend ↔ Microinteracciones & Motion — 1 cruce

#### Exclusión de Renderizado 3D Pesado en Pymes → Auditoría Mínima de Rendimiento Móvil en Lighthouse
- **Relación:** Advertencia ética
- **Mecanismo:** Incluir escenas WebGL o Three.js en sitios comerciales de pymes infla el JavaScript inicial y desploma el puntaje de Lighthouse móvil por debajo del umbral comercial seguro de 85.
- **Aplicación Operativa:**
  > Reemplaza cualquier canvas 3D decorativo por microinteracciones CSS/Tailwind sobre Next.js y bloquea el pase a producción si la auditoría de Lighthouse en perfil móvil baja de 85.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA

---


### Ingeniería Frontend ↔ CRO & Conversión — 3 cruces

#### Optimización de Core Web Vitals (LCP & INP) → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Advertencia ética
- **Mecanismo:** Si el botón principal sufre cambios de posición por renderizado tardío (alto CLS) o no responde de inmediato al toque (mal INP), el usuario percibe la interfaz como defectuosa o engañosa.
- **Aplicación Operativa:**
  > Reserva el espacio del contenedor del CTA con dimensiones fijas mínimas para evitar saltos de layout durante la hidratación de scripts y asegura que el handler de clic no bloquee el hilo principal de JavaScript.
- **Fuentes de Respaldo:** 

---

#### Contraste Perceptual y Accesibilidad Semántica (WCAG AA) → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Advertencia ética
- **Mecanismo:** Subordinar la legibilidad a una estética minimalista de bajo contraste o texto excesivamente fino degrada la conversión en dispositivos móviles bajo luz solar directa.
- **Aplicación Operativa:**
  > Verifica que el color de texto del botón contra su fondo supere una relación de contraste mínima de 4.5:1 y define un anillo de foco visible y nítido ('focus-visible:ring-2') para usuarios que navegan por teclado.
- **Fuentes de Respaldo:** 

---

#### Auditoría Mínima de Rendimiento Móvil en Lighthouse → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Mecánica operativa
- **Mecanismo:** Un CTA visualmente dominante pierde efectividad si el bundle móvil retrasa su hidratación o rompe su alineación en pantallas de 360px–390px.
- **Aplicación Operativa:**
  > Incluye en la auditoría previa a producción (Lighthouse móvil > 85) la verificación en móvil, tablet y escritorio de que el CTA primario sea interactivo en < 2 s y mantenga contraste y área táctil adecuada.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA

---


### Microinteracciones & Motion (intradominio) — 1 cruce

#### Presupuesto de Latencia en Respuesta Interactiva (INP) → Estados Optimistas en Interfaces Asíncronas
- **Relación:** Advertencia ética
- **Mecanismo:** Responder en menos de 200 ms mejora la sensación de control, pero falsificar un estado de envío completado antes de recibir confirmación real del servidor engaña al usuario si la operación falla.
- **Aplicación Operativa:**
  > Proporciona feedback táctil e indicador de procesamiento inmediato (< 200 ms) al pulsar el botón, pero muestra el estado 'Confirmado' únicamente tras validar la respuesta real del backend o webhook.
- **Fuentes de Respaldo:** 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---


### Microinteracciones & Motion ↔ CRO & Conversión — 2 cruces

#### Estados Optimistas en Interfaces Asíncronas → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Mecánica operativa
- **Mecanismo:** La respuesta visual inmediata al clic desactiva la urgencia de pulsar repetidamente y transmite una sensación de solidez operativa superior.
- **Aplicación Operativa:**
  > Al presionar el botón de envío, deshabilita el elemento y muestra inmediatamente un estado de carga sutil ('Procesando...') en lugar de congelar la pantalla a la espera de la API de backend.
- **Fuentes de Respaldo:** 

---

#### Filtro Conversacional IA con Guardrails y Handoff Estructurado → Presupuesto de Latencia en Respuesta Interactiva (INP)
- **Relación:** Mecánica operativa
- **Mecanismo:** Un asistente pesado que congela la interfaz al abrirse destruye la ventaja de respuesta inmediata en la ventana crítica de 5 minutos.
- **Aplicación Operativa:**
  > Carga el panel del asistente de forma diferida tras el renderizado inicial y anima su apertura solo con transform/opacity para mantener INP < 200 ms.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA; 02_Estandares_Industria_UX_Conversion_y_Web_Vitals — Estándares de Industria UX & Web Vitals

---


### CRO & Conversión (intradominio) — 2 cruces

#### Arquitectura de Confianza y Formularios Multipaso de Baja Fricción → Prueba Social Integrada y Validación en el Flujo
- **Relación:** Amplificación
- **Mecanismo:** Combinar sellos SSL, políticas de devolución y testimonios verificables junto al botón de envío neutraliza la ansiedad de último segundo.
- **Aplicación Operativa:**
  > Ubica distintivos de garantía, métodos de pago y un micro-testimonio específico a menos de 16px del botón de envío o checkout.
- **Fuentes de Respaldo:** Ecommerce y CRO - BTODigital — BTODigital

---

#### Filtro Conversacional IA con Guardrails y Handoff Estructurado → Anclaje de Call to Action y Reducción de Fricción
- **Relación:** Advertencia ética
- **Mecanismo:** Si el asistente IA inventa precios, promete resultados no garantizados o bloquea el contacto humano, provoca abandono y quejas comerciales.
- **Aplicación Operativa:**
  > Restringe el prompt del asistente a capturar 3 datos (nombre, necesidad y urgencia/presupuesto), bloquea cotizaciones libres y emite una ficha de 4 campos hacia WhatsApp o CRM.
- **Fuentes de Respaldo:** 01_Vision_Sitios_Premium_y_Asistentes_IA_Ajustada — Visión Sitios Premium y Asistentes IA

---

