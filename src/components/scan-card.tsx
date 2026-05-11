import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";

export type ScanRow = {
  id: string;
  product_name: string | null;
  brand: string | null;
  rating_stars: number | null;
  rating_tier: string | null;
  created_at: string;
  general_analysis: any;
};

const TIER_COLOR: Record<string, string> = {
  excellent: "text-tier-excellent bg-tier-excellent/15 ring-tier-excellent/30",
  good: "text-tier-good bg-tier-good/15 ring-tier-good/30",
  moderate: "text-tier-moderate bg-tier-moderate/15 ring-tier-moderate/30",
  poor: "text-tier-poor bg-tier-poor/15 ring-tier-poor/30",
  dangerous: "text-tier-dangerous bg-tier-dangerous/15 ring-tier-dangerous/30",
};

export function ScanCard({ scan }: { scan: ScanRow }) {
  const stars = Math.round(Number(scan.rating_stars ?? 0));
  const tier = (scan.rating_tier ?? "moderate").toLowerCase();
  const tierCls = TIER_COLOR[tier] ?? TIER_COLOR.moderate;
  const summary = scan.general_analysis?.summary ?? "";

  return (
    <Link to="/scan/$id" params={{ id: scan.id }} className="group block rounded-2xl border border-border/60 bg-surface/40 p-5 transition hover:border-primary/40">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-display text-base">{scan.product_name ?? "Unknown product"}</div>
          <div className="truncate text-xs text-muted-foreground">{scan.brand ?? "—"}</div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ring-1 ${tierCls}`}>
          {tier}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-1">
        {[1,2,3,4,5].map(i => (
          <Star key={i} className={`h-4 w-4 ${i <= stars ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />
        ))}
        <span className="ml-1 text-xs text-muted-foreground">{Number(scan.rating_stars ?? 0).toFixed(1)}</span>
      </div>
      {summary && <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{summary}</p>}
      <div className="mt-4 text-[11px] text-muted-foreground">{new Date(scan.created_at).toLocaleString()}</div>
    </Link>
  );
}
