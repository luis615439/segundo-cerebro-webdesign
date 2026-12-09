import type { ReactNode } from "react";
import type { DomainCategory } from "@/types/knowledge";
import { DOMAIN_LABELS, DOMAIN_STYLES } from "@/lib/knowledge";

export function DomainBadge({ domain }: { domain: DomainCategory }): ReactNode {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-bold ${DOMAIN_STYLES[domain].badge}`}>
      {DOMAIN_LABELS[domain]}
    </span>
  );
}
