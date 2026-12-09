"use client";

import { useEffect, useState, type ReactNode } from "react";
import { MatrixView } from "@/components/MatrixView";
import { GraphExplorer } from "@/components/graph/GraphExplorer";
import { KnowledgeSearch } from "@/components/KnowledgeSearch";
import { PromptLibrary } from "@/components/PromptLibrary";
import { TourModal } from "@/components/TourModal";
import { useHashTab, type SectionId } from "@/hooks/useHashTab";
import { dataset, nodeById } from "@/lib/dataset";
import { PROMPTS } from "@/data/prompts";

interface TabDef {
  id: SectionId;
  title: string;
  shortTitle: string;
  badge?: string;
}

const TABS: readonly TabDef[] = [
  { id: "matriz", title: "Matriz de Intersección", shortTitle: "Matriz", badge: String(dataset.edges.length) },
  { id: "explorador", title: "Explorador Conceptual", shortTitle: "Explorador", badge: String(dataset.nodes.length) },
  { id: "busqueda", title: "Búsqueda", shortTitle: "Búsqueda" },
  { id: "prompts", title: "Prompts Modelo", shortTitle: "Prompts", badge: String(PROMPTS.length) },
];

/** Contenedor principal con navegación por pestañas sincronizada bidireccionalmente con `#hash`. */
export function WorkspaceShell(): ReactNode {
  const { activeTab, conceptId: hashConceptId, promptElementId, setTab, setHash } = useHashTab("matriz");
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(null);

  const validHashConceptId = hashConceptId && nodeById.has(hashConceptId) ? hashConceptId : null;
  const effectiveConceptId = validHashConceptId ?? selectedConceptId;

  useEffect(() => {
    if (activeTab !== "prompts" || !promptElementId) return;
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById(promptElementId);
      if (el) {
        el.scrollIntoView({ block: "center" });
        el.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [activeTab, promptElementId]);

  useEffect(() => {
    if (activeTab !== "explorador" || !validHashConceptId) return;
    const frame = requestAnimationFrame(() => {
      const el = document.getElementById("concept-detail-panel");
      if (el) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [activeTab, validHashConceptId]);

  function selectTab(tab: SectionId): void {
    setTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSelectConcept(id: string | null): void {
    setSelectedConceptId(id);
    setHash(id ? `#concepto-${encodeURIComponent(id)}` : "#explorador");
  }

  function openConceptInExplorer(conceptId: string): void {
    setSelectedConceptId(conceptId);
    setHash(`#concepto-${encodeURIComponent(conceptId)}`);
  }

  function openPromptCard(promptId: string): void {
    const elementId = promptId.startsWith("prompt-") ? promptId : `prompt-${promptId}`;
    setHash(`#${elementId}`);
  }

  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="no-print flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-4xl">
              Segundo Cerebro · Diseño Web Moderno
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Dataset v{dataset.version} · {dataset.nodes.length} conceptos · {dataset.edges.length} cruces · actualizado{" "}
              {dataset.lastUpdated}
            </p>
          </div>
          <TourModal />
        </div>
      </header>

      <nav
        aria-label="Secciones"
        role="tablist"
        className="no-print sticky top-0 z-30 -mx-4 border-y border-gray-800 bg-[#0b0d12]/95 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6"
      >
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          {TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={active}
                aria-controls={`panel-${tab.id}`}
                onClick={() => selectTab(tab.id)}
                className={`flex items-center justify-center gap-2 rounded-lg border-2 px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 sm:justify-start ${
                  active
                    ? "border-yellow-300 bg-yellow-300 text-black"
                    : "border-gray-700 bg-black/70 text-gray-200 hover:border-gray-500 hover:text-white"
                }`}
              >
                <span className="sm:hidden">{tab.shortTitle}</span>
                <span className="hidden sm:inline">{tab.title}</span>
                {tab.badge ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs font-bold ${
                      active ? "bg-black/15 text-black" : "bg-gray-800 text-gray-300"
                    }`}
                  >
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      <main>
        <section
          id={`panel-${currentTab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${currentTab.id}`}
          className="pt-2"
        >
          <h2 className="no-print mb-5 text-2xl font-bold text-white">{currentTab.title}</h2>
          {activeTab === "matriz" && (
            <MatrixView onOpenPrompt={openPromptCard} onOpenConcept={openConceptInExplorer} />
          )}
          {activeTab === "explorador" && (
            <GraphExplorer selectedId={effectiveConceptId} onSelectId={handleSelectConcept} />
          )}
          {activeTab === "busqueda" && (
            <KnowledgeSearch onOpenConcept={openConceptInExplorer} onOpenPrompt={openPromptCard} />
          )}
          {activeTab === "prompts" && <PromptLibrary onOpenConcept={openConceptInExplorer} />}
        </section>
      </main>
    </div>
  );
}
