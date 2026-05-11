import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ScanCard } from "@/components/scan-card";

export const Route = createFileRoute("/_authenticated/history")({
  component: History,
});

function History() {
  const { data: scans = [], isLoading } = useQuery({
    queryKey: ["scans", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scans")
        .select("id,product_name,brand,rating_stars,rating_tier,created_at,general_analysis")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="container-ed py-10 md:py-16">
      <div className="font-mono-label mb-4">№ Archive · Vol. II</div>
      <h1 className="font-display text-5xl md:text-7xl italic leading-none mb-12">The<br />archive.</h1>
      <hr className="rule-thick mb-12" />

      {isLoading ? (
        <p className="font-mono-label">Loading…</p>
      ) : scans.length === 0 ? (
        <div className="border-2 border-foreground p-12 text-center">
          <div className="font-display text-3xl italic mb-4">Empty.</div>
          <Link to="/scan/new" className="inline-flex bg-foreground text-background px-8 py-4 font-mono-label border-2 border-foreground invert-hover">
            Begin →
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-foreground border-2 border-foreground">
          {scans.map((s) => <ScanCard key={s.id} scan={s as any} />)}
        </div>
      )}
    </div>
  );
}
