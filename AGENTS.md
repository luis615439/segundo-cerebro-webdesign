# AGENTS.md — Segundo Cerebro: Diseño Web Moderno

## 1. Contexto y Alcance
Este repositorio es una especialización del motor `segundo-cerebro` enfocada exclusivamente en **Diseño Web Moderno, Arquitectura de Información, Ingeniería Frontend, Microinteracciones y CRO**.

## 2. Reglas de Arquitectura (Inmutables)
- **No reescribir la UI ni el routing:** Mantener intactos `useHashTab.ts`, `WorkspaceShell.tsx`, `MatrixView.tsx` y `PromptLibrary.tsx`.
- **Contrato estricto de datos:** Toda modificación en `src/data/seed.json` debe cumplir el esquema `KnowledgeGraphDataset` en `src/types/knowledge.ts`.
- **Fail-Fast:** Si un cambio rompe `npm run check:data` o `npm run typecheck`, detenerse y corregir antes de continuar.

## 3. Dominios Canónicos (5 Únicos)
- `arquitectura_informacion` ("Arquitectura de Información")
- `diseno_visual_ui` ("Diseño Visual & UI")
- `ingenieria_frontend` ("Ingeniería Frontend")
- `microinteracciones` ("Microinteracciones & Motion")
- `cro_conversion` ("CRO & Conversión")

## 4. Tareas de Migración Pendientes para el Agente
1. Actualizar `DOMAIN_IDS` y `DomainId` en `src/types/knowledge.ts` con los 5 dominios canónicos.
2. Actualizar `DOMAIN_LABELS` en `src/lib/knowledge.ts` y los textos del encabezado en `WorkspaceShell.tsx` / `app/layout.tsx` para reflejar el enfoque en Diseño Web Moderno.
3. Adaptar las variables del inyector en `src/data/prompts.ts` y `PromptLibrary.tsx` a: `[Tipo de Proyecto]`, `[Stack Técnico]` y `[Objetivo Principal]`, y poblar `prompts.ts` con 3 plantillas de diseño web/UI.
4. Ajustar `src/lib/knowledge.check.mts` para validar los 5 dominios y correr renderizado estático SSR de `MatrixView`, `PromptLibrary` y `CopyButton`.
