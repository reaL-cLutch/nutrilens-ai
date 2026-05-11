import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { analyzeScan } from "@/lib/scan.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/scan/new")({
  component: NewScan,
});

const SLOTS = [
  { key: "front", label: "Front of pack" },
  { key: "ingredients", label: "Ingredient list" },
  { key: "nutrition", label: "Nutrition table" },
] as const;

function NewScan() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const analyze = useServerFn(analyzeScan);
  const [files, setFiles] = useState<Record<string, File | null>>({ front: null, ingredients: null, nutrition: null });
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");

  const setFile = (k: string, f: File | null) => setFiles((p) => ({ ...p, [k]: f }));

  const submit = async () => {
    if (!user) return;
    const list = Object.values(files).filter(Boolean) as File[];
    if (list.length === 0) { toast.error("Add at least one photo."); return; }
    setBusy(true);
    try {
      setStage("Uploading photographs…");
      const paths: string[] = [];
      for (const f of list) {
        const path = `${user.id}/${crypto.randomUUID()}-${f.name.replace(/[^\w.]+/g, "_")}`;
        const { error } = await supabase.storage.from("scan-images").upload(path, f, { contentType: f.type });
        if (error) throw error;
        paths.push(path);
      }
      setStage("Decoding the label…");
      const result: any = await analyze({ data: { imagePaths: paths } });
      if (result?.needsRetake) {
        toast.error(result.reason || "Image quality too low. Please retake.");
        setBusy(false); setStage(""); return;
      }
      toast.success("Verdict ready.");
      navigate({ to: "/scan/$id", params: { id: result.id } });
    } catch (e: any) {
      toast.error(e?.message ?? "Could not analyze.");
      setBusy(false); setStage("");
    }
  };

  return (
    <div className="container-ed py-10 md:py-16 max-w-5xl">
      <div className="font-mono-label mb-4">№ Scan · New entry</div>
      <h1 className="font-display text-5xl md:text-7xl italic leading-none mb-4">A new<br />verdict.</h1>
      <p className="text-lg text-muted-foreground max-w-2xl mb-12">
        Photograph the <em>front</em>, the <em>ingredient list</em>, and the <em>nutrition table</em>. The AI prefers all three. One will do.
      </p>
      <hr className="rule-thick mb-12" />

      <div className="grid md:grid-cols-3 gap-px bg-foreground border-2 border-foreground mb-12">
        {SLOTS.map((s, i) => (
          <UploadTile key={s.key} index={i + 1} label={s.label} file={files[s.key]} onChange={(f) => setFile(s.key, f)} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="font-mono-label text-muted-foreground">{stage || "Ready when you are."}</div>
        <button
          disabled={busy}
          onClick={submit}
          className="bg-foreground text-background px-12 py-5 font-mono-label border-2 border-foreground invert-hover disabled:opacity-50"
        >
          {busy ? "Analyzing…" : "Analyze →"}
        </button>
      </div>

      {busy && (
        <div className="mt-16 border-2 border-foreground p-10 text-center">
          <div className="font-mono-label mb-4">Working</div>
          <div className="font-display text-4xl italic mb-4">{stage}</div>
          <div className="w-full h-1 bg-border-light overflow-hidden">
            <div className="h-full bg-foreground animate-[scan_1.4s_linear_infinite]" style={{ width: "30%" }} />
          </div>
          <style>{`@keyframes scan { 0% { transform: translateX(-100%); } 100% { transform: translateX(400%); } }`}</style>
        </div>
      )}
    </div>
  );
}

function UploadTile({ index, label, file, onChange }: { index: number; label: string; file: File | null; onChange: (f: File | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const pick = (f: File | null) => {
    onChange(f);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  return (
    <div className="bg-background relative aspect-square">
      <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden"
        onChange={(e) => pick(e.target.files?.[0] ?? null)} />
      {preview ? (
        <button type="button" onClick={() => ref.current?.click()} className="block w-full h-full relative group">
          <img src={preview} alt={label} className="w-full h-full object-cover grayscale" />
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/40 transition-colors duration-100 flex items-end p-4">
            <span className="font-mono-label text-background opacity-0 group-hover:opacity-100">Replace</span>
          </div>
          <div className="absolute top-3 left-3 bg-background border-2 border-foreground px-2 py-1 font-mono-label">{String(index).padStart(2, "0")}</div>
        </button>
      ) : (
        <button type="button" onClick={() => ref.current?.click()} className="w-full h-full flex flex-col items-center justify-center gap-3 invert-hover p-6">
          <div className="font-mono-label opacity-60">{String(index).padStart(2, "0")}</div>
          <div className="font-display text-2xl italic text-center">{label}</div>
          <div className="font-mono-label">+ add photograph</div>
        </button>
      )}
      {file && <div className="absolute bottom-3 right-3 font-mono-label bg-background border-2 border-foreground px-2 py-1">{(file.size / 1024).toFixed(0)} kb</div>}
    </div>
  );
}
