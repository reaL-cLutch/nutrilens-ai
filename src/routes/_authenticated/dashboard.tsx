import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, ScanLine, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { ScanCard, type ScanRow } from "@/components/scan-card";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const [scans, setScans] = useState<ScanRow[] | null>(null);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    supabase.from("scans").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6)
      .then(({ data }) => setScans((data ?? []) as ScanRow[]));
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data?.full_name) setName(data.full_name.split(" ")[0]);
    });
  }, [user]);

  return (
    <div className="pb-24">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-sm text-muted-foreground">Welcome back{name ? `, ${name}` : ""}</div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">Your nutrition radar</h1>
        </div>
        <Link to="/scan/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" /> New scan
          </Button>
        </Link>
      </header>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Stat icon={ScanLine} label="Total scans" value={scans?.length ?? 0} />
        <Stat icon={Sparkles} label="Avg rating" value={scans && scans.length ? `${(scans.reduce((a, s) => a + (Number(s.rating_stars) || 0), 0) / scans.length).toFixed(1)} ★` : "—"} />
        <Stat icon={ScanLine} label="Last scan" value={scans?.[0] ? new Date(scans[0].created_at).toLocaleDateString() : "—"} />
      </div>

      <h2 className="mb-4 font-display text-xl">Recent scans</h2>
      {scans === null && <div className="text-muted-foreground">Loading…</div>}
      {scans && scans.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-surface/40 p-12 text-center">
          <ScanLine className="mx-auto h-10 w-10 text-primary/60" />
          <div className="mt-4 font-display text-lg">No scans yet</div>
          <p className="mt-1 text-sm text-muted-foreground">Scan your first food label to see how it stacks up.</p>
          <Link to="/scan/new"><Button className="mt-5 bg-primary text-primary-foreground hover:bg-primary/90"><Plus className="mr-2 h-4 w-4" />Scan a label</Button></Link>
        </div>
      )}
      {scans && scans.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {scans.map((s) => <ScanCard key={s.id} scan={s} />)}
        </div>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof ScanLine; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-surface/40 p-5">
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-2 font-display text-2xl">{value}</div>
    </div>
  );
}
