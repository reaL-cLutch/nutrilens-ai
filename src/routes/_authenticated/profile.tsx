import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

const CONDITIONS = ["Diabetes", "PCOS", "Thyroid", "Hypertension", "Fatty liver", "Heart disease", "Kidney disease", "Obesity", "Lactose intolerance", "Gluten sensitivity"];
const COMMON_ALLERGIES = ["Peanuts", "Tree nuts", "Dairy", "Eggs", "Soy", "Wheat", "Fish", "Shellfish"];

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active ? "border-primary/50 bg-primary/15 text-primary" : "border-border bg-surface/50 text-muted-foreground hover:text-foreground"
      }`}>{children}</button>
  );
}

function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "", age: "", sex: "", height_cm: "", weight_kg: "",
    goal: "", activity_level: "", diet: "",
    conditions: [] as string[], allergies: [] as string[],
  });

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setForm({
          full_name: data.full_name ?? "",
          age: data.age?.toString() ?? "",
          sex: data.sex ?? "",
          height_cm: data.height_cm?.toString() ?? "",
          weight_kg: data.weight_kg?.toString() ?? "",
          goal: data.goal ?? "",
          activity_level: data.activity_level ?? "",
          diet: data.diet ?? "",
          conditions: data.conditions ?? [],
          allergies: data.allergies ?? [],
        });
      }
      setLoading(false);
    });
  }, [user]);

  const toggle = (key: "conditions" | "allergies", val: string) => {
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter((x) => x !== val) : [...f[key], val],
    }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: form.full_name || null,
      age: form.age ? Number(form.age) : null,
      sex: form.sex || null,
      height_cm: form.height_cm ? Number(form.height_cm) : null,
      weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      goal: form.goal || null,
      activity_level: form.activity_level || null,
      diet: form.diet || null,
      conditions: form.conditions,
      allergies: form.allergies,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Profile saved");
    navigate({ to: "/dashboard" });
  };

  if (loading) return <div className="p-8 text-muted-foreground">Loading…</div>;

  return (
    <div className="mx-auto max-w-3xl pb-24">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold">Health profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">Used to personalize every analysis. Skip anything you'd rather not share.</p>
      </header>

      <form onSubmit={save} className="space-y-6 rounded-2xl border border-border/60 bg-surface/40 p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Name"><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></Field>
          <Field label="Age"><Input type="number" min={10} max={120} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} /></Field>
          <Field label="Sex">
            <Select value={form.sex} onValueChange={(v) => setForm({ ...form, sex: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="other">Other / prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Height (cm)"><Input type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} /></Field>
          <Field label="Weight (kg)"><Input type="number" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} /></Field>
          <Field label="Activity level">
            <Select value={form.activity_level} onValueChange={(v) => setForm({ ...form, activity_level: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sedentary">Sedentary</SelectItem>
                <SelectItem value="light">Lightly active</SelectItem>
                <SelectItem value="moderate">Moderately active</SelectItem>
                <SelectItem value="very">Very active</SelectItem>
                <SelectItem value="athlete">Athlete</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Goal">
            <Select value={form.goal} onValueChange={(v) => setForm({ ...form, goal: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="weight_loss">Weight loss</SelectItem>
                <SelectItem value="muscle_gain">Muscle gain</SelectItem>
                <SelectItem value="maintain">Maintain</SelectItem>
                <SelectItem value="general_health">General health</SelectItem>
                <SelectItem value="manage_condition">Manage a condition</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Diet">
            <Select value={form.diet} onValueChange={(v) => setForm({ ...form, diet: v })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="omnivore">Omnivore</SelectItem>
                <SelectItem value="vegetarian">Vegetarian</SelectItem>
                <SelectItem value="vegan">Vegan</SelectItem>
                <SelectItem value="keto">Keto</SelectItem>
                <SelectItem value="low_carb">Low carb</SelectItem>
                <SelectItem value="mediterranean">Mediterranean</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div>
          <Label className="mb-3 block">Health conditions</Label>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((c) => <Toggle key={c} active={form.conditions.includes(c)} onClick={() => toggle("conditions", c)}>{c}</Toggle>)}
          </div>
        </div>

        <div>
          <Label className="mb-3 block">Allergies</Label>
          <div className="flex flex-wrap gap-2">
            {COMMON_ALLERGIES.map((c) => <Toggle key={c} active={form.allergies.includes(c)} onClick={() => toggle("allergies", c)}>{c}</Toggle>)}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
