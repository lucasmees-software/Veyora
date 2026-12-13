import Link from "next/link";
import { VeyoraMark } from "@/components/brand/veyora-mark";
import { Badge } from "@/components/ui/badge";

export function AiInsightCard({ insight }: { insight: string }) {
  return (
    <section
      aria-labelledby="ai-insight"
      className="rounded-panel border border-border bg-card p-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <VeyoraMark aria-hidden="true" className="h-3.5 w-auto text-accent" />
          <h2 id="ai-insight" className="text-sm font-semibold">
            VEYORA AI
          </h2>
        </div>
        <Badge>Preview</Badge>
      </div>
      <p className="mt-3 text-xs text-muted">Weekly insight</p>
      <p className="mt-1 text-base">{insight}</p>
      <Link
        href="/progress"
        className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-accent"
      >
        See progress →
      </Link>
    </section>
  );
}