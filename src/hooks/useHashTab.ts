"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type SectionId = "matriz" | "explorador" | "busqueda" | "prompts";

export interface ParsedHash {
  tab: SectionId;
  conceptId: string | null;
  promptElementId: string | null;
}

const VALID_TABS: ReadonlySet<string> = new Set<SectionId>(["matriz", "explorador", "busqueda", "prompts"]);

/** Parsea un `#hash` de la URL a su pestaña activa y destino opcional (`#concepto-*` o `#prompt-*`). */
export function parseHash(rawHash: string, defaultTab: SectionId = "matriz"): ParsedHash {
  const hash = rawHash.replace(/^#/, "").trim();
  if (!hash) {
    return { tab: defaultTab, conceptId: null, promptElementId: null };
  }
  if (VALID_TABS.has(hash)) {
    return { tab: hash as SectionId, conceptId: null, promptElementId: null };
  }
  if (hash.startsWith("prompt-")) {
    return { tab: "prompts", conceptId: null, promptElementId: hash };
  }
  if (hash.startsWith("concepto-")) {
    const rawId = hash.slice("concepto-".length);
    let conceptId: string | null = null;
    try {
      conceptId = decodeURIComponent(rawId) || null;
    } catch {
      conceptId = rawId || null;
    }
    return { tab: "explorador", conceptId, promptElementId: null };
  }
  return { tab: defaultTab, conceptId: null, promptElementId: null };
}

// `history.replaceState` no dispara `hashchange`; notificamos suscriptores en memoria para mantener sincronía inmediata.
const listeners = new Set<() => void>();

function emitHashChange(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
    window.removeEventListener("popstate", listener);
  };
}

function getClientHash(): string {
  return window.location.hash;
}

function getServerHash(): string {
  return "";
}

/**
 * Sincroniza bidireccionalmente la pestaña activa con `window.location.hash` usando `history.replaceState`.
 * Usa `useSyncExternalStore` para montar directamente la pestaña indicada en el hash sin recaer en `matriz`.
 */
export function useHashTab(defaultTab: SectionId = "matriz"): {
  activeTab: SectionId;
  conceptId: string | null;
  promptElementId: string | null;
  setTab: (tab: SectionId) => void;
  setHash: (hash: string) => void;
} {
  const rawHash = useSyncExternalStore(subscribe, getClientHash, getServerHash);
  const parsed = useMemo(() => parseHash(rawHash, defaultTab), [rawHash, defaultTab]);

  const setHash = useCallback((nextHash: string) => {
    const formatted = nextHash.startsWith("#") ? nextHash : `#${nextHash}`;
    if (window.location.hash !== formatted) {
      window.history.replaceState(null, "", formatted);
    }
    emitHashChange();
  }, []);

  const setTab = useCallback(
    (tab: SectionId) => {
      setHash(`#${tab}`);
    },
    [setHash],
  );

  return {
    activeTab: parsed.tab,
    conceptId: parsed.conceptId,
    promptElementId: parsed.promptElementId,
    setTab,
    setHash,
  };
}
