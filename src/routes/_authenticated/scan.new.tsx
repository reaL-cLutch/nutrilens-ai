import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Upload, X, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { analyzeScan } from "@/lib/scan.functions";

export const Route = createFileRoute("/_authenticated/scan/new")({
  component: NewScan,
});

function NewScan() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const analyze = useServerFn(analyzeScan);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");

  const onPick = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list).slice(0, 3 - files.length);
    setFiles((f) => [...f, ...next]);
    setPreviews((p) => [...p, ...next.map((f) => URL.createObjectURL(f))]);
  };

  const remove = (i: number) => {
    setFiles((f) => f.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const submit = async () => {
    if (!user || files.length === 0) return;
    setBusy(true);
    try {
      setStage("Uploading photos…");
      const paths: string[] = [];
      for (const f of files) {
        const ext = f.name.split(".").pop() || "jpg";
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("scan-images").upload(path, f, { contentType: f.type });
        if (error) throw error;
        paths.push(path);
      }

      setStage("AI is reading the label…");
      const result = await analyze({ data: { imagePaths: paths } });

      if (result.needsRetake) {
        toast.error(result.reason);
        setBusy(false);
        return;
      }

      setStage("Done!");
      navigate({ to: "/scan/$id", params: { id: result.scanId } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
      setBusy(false);
    }
  };

  if (busy) {
    return (
      <div className="grid min-h-[60vh] place-items-center pb-24">
        <div className="text-center">
          <div className="relative mx-auto h-20 w-20">
            <div className="absolute inset-0 animate-ping rounded-full bg-primary/30" />
            <div className="relative grid h-20 w-20 place-items-center rounded-full bg-primary/15 ring-1 ring-primary/40">
              <Sparkles className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>
          <div className="mt-6 font-display text-xl">{stage}</div>
          <p className="mt-2 text-sm text-muted-foreground">This usually takes 10–20 seconds.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-24">
      <h1 className="font-display text-3xl font-semibold">New scan</h1>
      <p className="mt-1 text-sm text-muted-foreground">Add up to 3 photos: front of pack, ingredients, and nutrition table for best results.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {previews.map((src, i) => (
          <div key={i} className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-border bg-surface/40">
            <img src={src} alt={`Label ${i + 1}`} className="h-full w-full object-cover" />
            <button onClick={() => remove(i)} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-background/80 text-foreground hover:bg-background">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        {files.length < 3 && (
          <label className="grid aspect-[3/4] cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-border bg-surface/30 text-muted-foreground transition hover:border-primary/50 hover:text-foreground">
            <input type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={(e) => onPick(e.target.files)} />
            <div className="text-center">
              <Camera className="mx-auto h-8 w-8" />
              <div className="mt-2 text-sm">Add photo</div>
            </div>
          </label>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <label className="cursor-pointer">
          <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onPick(e.target.files)} />
          <Button variant="outline" asChild={false} type="button" className="border-border" onClick={(e) => (e.currentTarget.previousSibling as HTMLInputElement).click()}>
            <Upload className="mr-2 h-4 w-4" /> Upload from device
          </Button>
        </label>
        <Button disabled={files.length === 0} onClick={submit} className="bg-primary text-primary-foreground hover:bg-primary/90">
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Analyze {files.length > 0 && `(${files.length})`}
        </Button>
      </div>
    </div>
  );
}
