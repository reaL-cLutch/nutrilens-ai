import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/scan/$id")({
  component: ScanResult,
});

function ScanResult() {
  const { id } = Route.useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["scan", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("scans").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <div className="container-ed py-16 font-mono-label">Loading…</div>;
  if (error || !data) return <div className="container-ed py-16 font-mono-label">Not found.</div>;

  const stars = Number(data.rating_stars ?? 0);
  const tier = (data.rating_tier ?? "moderate") as string;
  const ga: any = data.general_analysis ?? {};
  const personalized: any = data.personalized ?? ga.personalized ?? {};
  const ingr: any = data.parsed_ingredients ?? {};
  const nutrition: any = data.parsed_nutrition ?? {};

  return (
    <article className="container-ed py-10 md:py-16 max-w-5xl">
      {/* Masthead */}
      <header className="mb-12">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <Link to="/history" className="font-mono-label underline-link">← Back to archive</Link>
          <div className="font-mono-label text-muted-foreground">
            {new Date(data.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "2-digit" })}
          </div>
        </div>
        <hr className="rule-thick mb-8" />
        <div className="font-mono-label mb-4">Specimen · {data.brand ?? "Unknown brand"}</div>
        <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.9] italic">{data.product_name ?? "Untitled"}</h1>
      </header>

      {/* Verdict band */}
      <section className="grid md:grid-cols-12 gap-px bg-foreground border-2 border-foreground mb-16">
        <div className="md:col-span-4 bg-background p-8">
          <div className="font-mono-label mb-3">Rating</div>
          <div className="font-display text-8xl leading-none">{stars.toFixed(1)}<span className="text-muted-foreground/40 text-5xl">/5</span></div>
        </div>
        <div className="md:col-span-3 bg-background p-8">
          <div className="font-mono-label mb-3">Tier</div>
          <div className="font-display text-3xl italic capitalize">{tier}</div>
        </div>
        <div className="md:col-span-5 bg-foreground text-background p-8">
          <div className="font-mono-label text-background/60 mb-3">Personal compatibility</div>
          <div className="font-display text-7xl leading-none">{personalized?.compatibility_pct ?? "—"}<span className="text-background/40 text-3xl">%</span></div>
        </div>
      </section>

      {/* Lede */}
      {ga.summary && (
        <p className="dropcap text-xl md:text-2xl leading-relaxed mb-16 font-light">{ga.summary}</p>
      )}

      {/* Personalized verdict */}
      {personalized?.headline && (
        <section className="bg-foreground text-background p-10 md:p-12 mb-16 texture-vertical-light relative">
          <div className="relative">
            <div className="font-mono-label text-background/60 mb-4">— For you —</div>
            <div className="font-display italic text-3xl md:text-5xl leading-tight mb-6">"{personalized.headline}"</div>
            {personalized.reasons?.length > 0 && (
              <ul className="space-y-2 max-w-2xl">
                {personalized.reasons.map((r: string, i: number) => (
                  <li key={i} className="border-b border-background/20 pb-2 text-lg">— {r}</li>
                ))}
              </ul>
            )}
            {personalized.verdict && (
              <div className="font-mono-label text-background/60 mt-8">Verdict · {personalized.verdict.replace(/_/g, " ")}</div>
            )}
          </div>
        </section>
      )}

      {/* Two columns: nutrition + ingredients */}
      <section className="grid md:grid-cols-2 gap-12 mb-16">
        <div>
          <div className="font-mono-label mb-4">Nutrition · per serving</div>
          <hr className="border-t-2 border-foreground mb-2" />
          <table className="w-full">
            <tbody className="font-mono text-sm">
              {Object.entries(nutrition).map(([k, v]) => v != null && (
                <tr key={k} className="border-b border-border-light">
                  <td className="py-2 capitalize">{k.replace(/_/g, " ")}</td>
                  <td className="py-2 text-right font-medium">{String(v)}</td>
                </tr>
              ))}
              {Object.keys(nutrition).length === 0 && <tr><td className="py-3 italic text-muted-foreground">No nutrition data parsed.</td></tr>}
            </tbody>
          </table>
        </div>

        <div>
          <div className="font-mono-label mb-4">Ingredients · {ingr.list?.length ?? 0} items</div>
          <hr className="border-t-2 border-foreground mb-2" />
          <ol className="space-y-1 text-base">
            {(ingr.list ?? []).map((it: string, i: number) => {
              const flag = (ga.ingredient_flags ?? []).find((f: any) => f.ingredient?.toLowerCase().includes(it.toLowerCase().split(" ")[0]));
              const danger = flag?.risk === "avoid";
              const caution = flag?.risk === "caution";
              return (
                <li key={i} className="flex items-start gap-3 py-2 border-b border-border-light">
                  <span className="font-mono text-xs text-muted-foreground w-6 pt-1">{String(i + 1).padStart(2, "0")}</span>
                  <span className={`flex-1 ${danger ? "line-through decoration-2 font-bold" : ""} ${caution ? "italic" : ""}`}>{it}</span>
                  {flag && (
                    <span className="font-mono-label border-2 border-foreground px-2 py-0.5">
                      {flag.risk}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Good / Bad / Hidden / Traps */}
      <section className="grid md:grid-cols-2 gap-px bg-foreground border-2 border-foreground mb-16">
        <Block title="In favour" items={ga.good ?? []} />
        <Block title="Against" items={ga.bad ?? []} strike />
        <Block title="Hidden concerns" items={ga.hidden ?? []} italic />
        <Block title="Marketing traps" items={ga.marketing_traps ?? []} italic />
      </section>

      {/* Recommendation */}
      {ga.daily_recommendation && (
        <section className="border-2 border-foreground p-10 md:p-12 mb-16">
          <div className="font-mono-label mb-4">Daily recommendation</div>
          <p className="font-display text-2xl md:text-3xl italic leading-snug">{ga.daily_recommendation}</p>
        </section>
      )}

      <hr className="rule-thick mb-8" />
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <Link to="/scan/new" className="bg-foreground text-background px-8 py-4 font-mono-label border-2 border-foreground invert-hover">+ Scan another</Link>
        <Link to="/history" className="px-8 py-4 font-mono-label border-2 border-foreground invert-hover">View archive →</Link>
      </div>
    </article>
  );
}

function Block({ title, items, strike, italic }: { title: string; items: string[]; strike?: boolean; italic?: boolean }) {
  if (!items?.length) return <div className="bg-background p-8"><div className="font-mono-label mb-2">{title}</div><div className="text-muted-foreground italic">— none noted —</div></div>;
  return (
    <div className="bg-background p-8">
      <div className="font-mono-label mb-4 pb-2 border-b-2 border-foreground">{title}</div>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className={`border-b border-border-light pb-2 ${strike ? "line-through decoration-2" : ""} ${italic ? "italic" : ""}`}>{it}</li>
        ))}
      </ul>
    </div>
  );
}
