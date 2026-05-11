import { Link } from "@tanstack/react-router";

export type ScanRow = {
  id: string;
  product_name: string | null;
  brand: string | null;
  rating_stars: number | null;
  rating_tier: string | null;
  created_at: string;
  general_analysis: any;
};

export function ScanCard({ scan }: { scan: ScanRow }) {
  const stars = Number(scan.rating_stars ?? 0);
  const tier = (scan.rating_tier ?? "moderate").toLowerCase();
  const summary = scan.general_analysis?.summary ?? "";

  return (
    <Link to="/scan/$id" params={{ id: scan.id }} className="block bg-background p-6 invert-hover">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="min-w-0 flex-1">
          <div className="font-mono-label mb-1 truncate">{scan.brand ?? "—"}</div>
          <div className="font-display text-2xl truncate">{scan.product_name ?? "Untitled"}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-display text-4xl leading-none">{stars.toFixed(1)}</div>
          <div className="font-mono-label mt-1">{tier}</div>
        </div>
      </div>
      {summary && <p className="text-sm leading-relaxed line-clamp-2 mb-4 italic">{summary}</p>}
      <div className="font-mono-label text-muted-foreground">{new Date(scan.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" })}</div>
    </Link>
  );
}
