import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

type Profile = {
  full_name: string | null;
  age: number | null;
  sex: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  goal: string | null;
  activity_level: string | null;
  diet: string | null;
  conditions: string[];
  allergies: string[];
};

const empty: Profile = { full_name: "", age: null, sex: "", height_cm: null, weight_kg: null, goal: "", activity_level: "", diet: "", conditions: [], allergies: [] };

function ProfilePage() {
  const { user } = useAuth();
  const [p, setP] = useState<Profile>(empty);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) setP({ ...empty, ...data, conditions: data.conditions ?? [], allergies: data.allergies ?? [] });
      setLoaded(true);
    });
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({ id: user.id, ...p });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Profile saved.");
  };

  return (
    <div className="container-ed py-10 md:py-16 max-w-4xl">
      <div className="font-mono-label mb-4">№ Profile · Vol. III</div>
      <h1 className="font-display text-5xl md:text-7xl italic leading-none mb-4">Your<br />dossier.</h1>
      <p className="text-lg text-muted-foreground max-w-xl mb-12">Used to personalize every verdict. Stored privately. Never sold.</p>
      <hr className="rule-thick mb-12" />

      {!loaded ? <p className="font-mono-label">Loading…</p> : (
        <form onSubmit={save} className="space-y-12">
          <Section title="Identity">
            <Input label="Full name" value={p.full_name ?? ""} onChange={(v) => setP({ ...p, full_name: v })} />
            <Input label="Age" type="number" value={p.age ?? ""} onChange={(v) => setP({ ...p, age: v ? Number(v) : null })} />
            <Select label="Sex" value={p.sex ?? ""} onChange={(v) => setP({ ...p, sex: v })} options={["", "female", "male", "other"]} />
          </Section>

          <Section title="Body">
            <Input label="Height (cm)" type="number" value={p.height_cm ?? ""} onChange={(v) => setP({ ...p, height_cm: v ? Number(v) : null })} />
            <Input label="Weight (kg)" type="number" value={p.weight_kg ?? ""} onChange={(v) => setP({ ...p, weight_kg: v ? Number(v) : null })} />
          </Section>

          <Section title="Intent">
            <Select label="Goal" value={p.goal ?? ""} onChange={(v) => setP({ ...p, goal: v })} options={["", "weight_loss", "muscle_gain", "maintenance", "longevity", "energy"]} />
            <Select label="Activity level" value={p.activity_level ?? ""} onChange={(v) => setP({ ...p, activity_level: v })} options={["", "sedentary", "light", "moderate", "active", "athlete"]} />
            <Select label="Diet" value={p.diet ?? ""} onChange={(v) => setP({ ...p, diet: v })} options={["", "omnivore", "vegetarian", "vegan", "pescatarian", "keto", "paleo", "mediterranean"]} />
          </Section>

          <Section title="Health">
            <TagInput label="Medical conditions" tags={p.conditions} setTags={(t) => setP({ ...p, conditions: t })} placeholder="diabetes, hypertension, …" />
            <TagInput label="Allergies & intolerances" tags={p.allergies} setTags={(t) => setP({ ...p, allergies: t })} placeholder="peanuts, gluten, …" />
          </Section>

          <button disabled={busy} className="bg-foreground text-background px-10 py-4 font-mono-label border-2 border-foreground invert-hover disabled:opacity-50">
            {busy ? "Saving…" : "Save dossier →"}
          </button>
        </form>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="flex items-center gap-4 mb-8">
        <h2 className="font-display text-2xl italic">{title}</h2>
        <hr className="flex-1 rule-thick" />
      </div>
      <div className="grid md:grid-cols-2 gap-x-10 gap-y-6">{children}</div>
    </section>
  );
}

function Input({ label, value, onChange, type = "text" }: { label: string; value: any; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <div className="font-mono-label mb-3">{label}</div>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border-0 border-b-2 border-foreground py-3 text-lg outline-none focus:border-b-4" />
    </label>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block">
      <div className="font-mono-label mb-3">{label}</div>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border-0 border-b-2 border-foreground py-3 text-lg outline-none focus:border-b-4">
        {options.map((o: string) => <option key={o} value={o}>{o || "—"}</option>)}
      </select>
    </label>
  );
}

function TagInput({ label, tags, setTags, placeholder }: { label: string; tags: string[]; setTags: (t: string[]) => void; placeholder?: string }) {
  const [v, setV] = useState("");
  const add = () => {
    const t = v.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setV("");
  };
  return (
    <label className="block md:col-span-2">
      <div className="font-mono-label mb-3">{label}</div>
      <div className="flex gap-2 mb-3">
        <input value={v} onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className="flex-1 bg-transparent border-0 border-b-2 border-foreground py-3 text-lg outline-none focus:border-b-4" />
        <button type="button" onClick={add} className="px-6 font-mono-label border-2 border-foreground invert-hover">Add</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((t) => (
          <button key={t} type="button" onClick={() => setTags(tags.filter((x) => x !== t))}
            className="font-mono-label px-3 py-1 border-2 border-foreground invert-hover">
            {t} ×
          </button>
        ))}
      </div>
    </label>
  );
}
