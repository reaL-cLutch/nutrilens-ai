import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ScanCard } from "@/components/scan-card";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { data: scans = [], isLoading } = useQuery({
    queryKey: ["scans", "recent"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scans")
        .select("id,product_name,brand,rating_stars,rating_tier,created_at,general_analysis")
        .order("created_at", { ascending: false })
        .limit(8);
      if (error) throw error;
      return data ?? [];
    },
  });

  const total = scans.length;
  const avg = total ? (scans.reduce((s, x) => s + Number(x.rating_stars ?? 0), 0) / total) : 0;
  const cleanCount = scans.filter((s) => Number(s.rating_stars ?? 0) >= 4).length;

  return (
    <div className="container-ed py-10 md:py-16">
      <header className="mb-12 md:mb-16">
        <div className="font-mono-label mb-4">№ Overview · Vol. I</div>
        <h1 className="font-display text-5xl md:text-7xl italic leading-none">Today's<br />ledger.</h1>
      </header>

      <hr className="rule-thick mb-12" />

      <section className="grid md:grid-cols-3 border-2 border-foreground mb-16">
        <Stat label="Scans collected" value={String(total)} />
        <Stat label="Average stars" value={avg.toFixed(1)} bordered />
        <Stat label="Verdicts ≥ 4★" value={String(cleanCount)} />
      </section>

      <div className="flex items-end justify-between mb-8 gap-4">
        <h2 className="font-display text-3xl md:text-4xl italic">Recent verdicts.</h2>
        <Link to="/history" className="font-mono-label underline-link">View archive →</Link>
      </div>
      <hr className="border-t-2 border-foreground mb-8" />

      {isLoading ? (
        <p className="font-mono-label text-muted-foreground">Loading…</p>
      ) : scans.length === 0 ? (
        <div className="border-2 border-foreground p-10 text-center">
          <div className="font-display text-3xl italic mb-4">No verdicts yet.</div>
          <p className="text-muted-foreground mb-6">Begin by scanning your first label.</p>
          <Link to="/scan/new" className="inline-flex bg-foreground text-background px-8 py-4 font-mono-label border-2 border-foreground invert-hover">
            Scan your first label →
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-px bg-foreground border-2 border-foreground">
          {scans.map((s) => <ScanCard key={s.id} scan={s as any} />)}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, bordered }: { label: string; value: string; bordered?: boolean }) {
  return (
    <div className={`bg-foreground text-background p-8 ${bordered ? "md:border-x-2 border-background/30" : ""} texture-vertical-light relative`}>
      <div className="relative">
        <div className="font-mono-label text-background/60 mb-4">{label}</div>
        <div className="font-display text-6xl md:text-7xl leading-none">{value}</div>
      </div>
    </div>
  );
}
