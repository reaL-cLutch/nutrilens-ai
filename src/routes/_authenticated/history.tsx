import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { ScanCard, type ScanRow } from "@/components/scan-card";

export const Route = createFileRoute("/_authenticated/history")({
  component: History,
});

function History() {
  const { user } = useAuth();
  const [scans, setScans] = useState<ScanRow[] | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("scans").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setScans((data ?? []) as ScanRow[]));
  }, [user]);

  return (
    <div className="pb-24">
      <h1 className="font-display text-3xl font-semibold mb-6">Scan history</h1>
      {scans === null && <div className="text-muted-foreground">Loading…</div>}
      {scans && scans.length === 0 && <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No scans yet.</div>}
      {scans && scans.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {scans.map((s) => <ScanCard key={s.id} scan={s} />)}
        </div>
      )}
    </div>
  );
}
