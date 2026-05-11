import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Star, CheckCircle2, AlertTriangle, Eye, Megaphone, ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/scan/$id")({
  component: ScanDetail,
});

const TIER_COLOR: Record<string, string> = {
  excellent: "text-tier-excellent bg-tier-excellent/15 ring-tier-excellent/30",
  good: "text-tier-good bg-tier-good/15 ring-tier-good/30",
  moderate: "text-tier-moderate bg-tier-moderate/15 ring-tier-moderate/30",
  poor: "text-tier-poor bg-tier-poor/15 ring-tier-poor/30",
  dangerous: "text-tier-dangerous bg-tier-dangerous/15 ring-tier-dangerous/30",
};

const RISK_COLOR: Record<string, string> = {
  safe: "bg-tier-excellent/15 text-tier-excellent ring-tier-excellent/30",
  caution: "bg-tier-moderate/15 text-tier-moderate ring-tier-moderate/30",
  avoid: "bg-tier-dangerous/15 text-tier-dangerous ring-tier-dangerous/30",
};

function ScanDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const [scan, setScan] = useState<any>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data, error } = await supabase.from("scans").select("*").eq("id", id).maybeSingle();
      if (error || !data) { toast.error("Scan not found"); setLoading(false); return; }
      setScan(data);
      const urls = await Promise.all(
        (data.image_paths ?? []).map(async (p: string) => {
          const { data: s } = await supabase.storage.from("scan-images").createSignedUrl(p, 600);
          return s?.signedUrl ?? "";
        }),
      );
      setImageUrls(urls.filter(Boolean));
      setLoading(false);
    })();
  }, [id, user]);

  const onDelete = async () => {
    if (!confirm("Delete this scan?")) return;
    await supabase.from("scans").delete().eq("id", id);
    toast.success("Deleted");
    history.back();
  };

  if (loading) return <div className="p-8 text-muted-foreground">Loading…</div>;
  if (!scan) return <div className="p-8 text-muted-foreground">Not found.</div>;

  const stars = Number(scan.rating_stars ?? 0);
  const tier = (scan.rating_tier ?? "moderate").toLowerCase();
  const ga = scan.general_analysis ?? {};
  const p = scan.personalized ?? {};
  const ingredients = scan.parsed_ingredients?.list ?? [];
  const claims = scan.parsed_ingredients?.front_claims ?? [];
  const flags: any[] = ga.ingredient_flags ?? [];
  const nut = scan.parsed_nutrition ?? {};

  return (
    <div className="pb-24">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <Button variant="ghost" size="sm" onClick={onDelete} className="text-muted-foreground hover:text-destructive">
          <Trash2 className="mr-1 h-4 w-4" /> Delete
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <div className="glass rounded-3xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{scan.brand ?? "—"}</div>
                <h1 className="mt-1 font-display text-3xl font-semibold">{scan.product_name ?? "Unknown product"}</h1>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ring-1 ${TIER_COLOR[tier]}`}>{tier}</span>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`h-7 w-7 ${i <= Math.round(stars) ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />
                ))}
              </div>
              <div className="font-display text-3xl">{stars.toFixed(1)}</div>
              <div className="text-sm text-muted-foreground">/ 5</div>
            </div>

            {ga.summary && <p className="mt-5 text-base leading-relaxed">{ga.summary}</p>}

            {ga.ultra_processed_score != null && (
              <div className="mt-5 rounded-xl bg-muted/40 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Ultra-processed score</span>
                  <span className="font-semibold">{ga.ultra_processed_score}/10</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-background">
                  <div className="h-full bg-gradient-to-r from-tier-excellent via-tier-moderate to-tier-dangerous" style={{ width: `${(ga.ultra_processed_score / 10) * 100}%` }} />
                </div>
              </div>
            )}
          </div>

          <Section icon={CheckCircle2} title="The good" color="tier-excellent" items={ga.good} />
          <Section icon={AlertTriangle} title="The bad" color="tier-poor" items={ga.bad} />
          <Section icon={Eye} title="Hidden concerns" color="tier-moderate" items={ga.hidden} />
          <Section icon={Megaphone} title="Marketing traps" color="tier-dangerous" items={ga.marketing_traps} />

          {flags.length > 0 && (
            <div className="rounded-2xl border border-border/60 bg-surface/40 p-6">
              <h3 className="mb-4 font-display text-lg">Ingredient breakdown</h3>
              <div className="space-y-2">
                {flags.map((f, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-muted/30 p-3">
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ring-1 ${RISK_COLOR[f.risk] ?? RISK_COLOR.caution}`}>{f.risk}</span>
                    <div>
                      <div className="font-medium">{f.ingredient}</div>
                      <div className="text-sm text-muted-foreground">{f.why}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {Object.keys(nut).length > 0 && (
            <div className="rounded-2xl border border-border/60 bg-surface/40 p-6">
              <h3 className="mb-4 font-display text-lg">Nutrition</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(nut).map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-muted/30 p-3">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k.replace(/_/g, " ").replace(" g", " (g)").replace(" mg", " (mg)")}</div>
                    <div className="font-display text-lg">{String(v)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ingredients.length > 0 && (
            <div className="rounded-2xl border border-border/60 bg-surface/40 p-6">
              <h3 className="mb-4 font-display text-lg">Ingredients (as printed)</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{ingredients.join(", ")}</p>
              {claims.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {claims.map((c: string, i: number) => (
                    <span key={i} className="rounded-full bg-muted/50 px-2.5 py-1 text-xs">"{c}"</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="glass sticky top-6 rounded-3xl p-6">
            <div className="text-xs uppercase tracking-widest text-primary">Personalized for you</div>
            {p.compatibility_pct != null && (
              <div className="mt-3 flex items-baseline gap-2">
                <div className={`font-display text-5xl ${
                  p.compatibility_pct >= 70 ? "text-tier-excellent" :
                  p.compatibility_pct >= 40 ? "text-tier-moderate" : "text-tier-dangerous"
                }`}>{p.compatibility_pct}%</div>
                <div className="text-sm text-muted-foreground">match</div>
              </div>
            )}
            {p.headline && <div className="mt-4 font-display text-lg leading-snug">{p.headline}</div>}
            {p.reasons?.length > 0 && (
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {p.reasons.map((r: string, i: number) => <li key={i}>• {r}</li>)}
              </ul>
            )}
            {p.who_should_avoid?.length > 0 && (
              <div className="mt-5">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Avoid if you have</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.who_should_avoid.map((w: string, i: number) => <span key={i} className="rounded-full bg-tier-dangerous/15 px-2 py-0.5 text-[11px] text-tier-dangerous">{w}</span>)}
                </div>
              </div>
            )}
            {ga.daily_recommendation && (
              <div className="mt-5 border-t border-border pt-4 text-sm">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Daily intake</div>
                <p className="mt-1">{ga.daily_recommendation}</p>
              </div>
            )}
          </div>

          {imageUrls.length > 0 && (
            <div className="rounded-2xl border border-border/60 bg-surface/40 p-4">
              <div className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Photos</div>
              <div className="grid grid-cols-3 gap-2">
                {imageUrls.map((u, i) => (
                  <a key={i} href={u} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden rounded-lg">
                    <img src={u} alt={`Label ${i + 1}`} className="h-full w-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, color, items }: { icon: any; title: string; color: string; items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="rounded-2xl border border-border/60 bg-surface/40 p-6">
      <div className="mb-3 flex items-center gap-2">
        <Icon className={`h-5 w-5 text-${color}`} />
        <h3 className="font-display text-lg">{title}</h3>
      </div>
      <ul className="space-y-2 text-sm">
        {items.map((it, i) => <li key={i} className="leading-relaxed">• {it}</li>)}
      </ul>
    </div>
  );
}
