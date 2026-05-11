import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/dashboard` },
        });
        if (error) throw error;
        toast.success("Check your email to confirm your account.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/dashboard" });
      }
    } catch (err: any) {
      toast.error(err.message ?? "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/dashboard` });
      if (r.error) throw r.error;
      if (!r.redirected) navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Google sign-in failed.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left editorial */}
      <div className="bg-foreground text-background p-10 md:p-16 flex flex-col justify-between texture-vertical-light relative">
        <div className="relative">
          <Link to="/" className="font-display text-xl">NutriLens<span className="italic font-light">/ai</span></Link>
        </div>
        <div className="relative">
          <div className="font-mono-label text-background/60 mb-6">— Welcome —</div>
          <h1 className="font-display text-6xl md:text-8xl italic leading-none">{mode === "signup" ? "Begin." : "Return."}</h1>
          <p className="mt-8 max-w-sm text-lg text-background/80 font-light">
            {mode === "signup"
              ? "Create an account. We will not email you. We will not advertise. We will simply read your labels."
              : "Sign in to consult the verdicts you have collected."}
          </p>
        </div>
        <div className="font-mono-label text-background/60 relative">№ {mode === "signup" ? "002" : "001"}</div>
      </div>

      {/* Right form */}
      <div className="p-8 md:p-16 flex flex-col justify-center max-w-xl">
        <div className="font-mono-label mb-6">{mode === "signup" ? "Create account" : "Sign in"}</div>
        <hr className="rule-thick mb-10" />
        <form onSubmit={submit} className="space-y-8">
          {mode === "signup" && (
            <Field label="Full name">
              <input value={name} onChange={(e) => setName(e.target.value)} required className="ed-input" placeholder="Iris N." />
            </Field>
          )}
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="ed-input" placeholder="you@domain.com" />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="ed-input" placeholder="•••••••" />
          </Field>
          <button disabled={busy} type="submit" className="w-full bg-foreground text-background py-4 font-mono-label border-2 border-foreground invert-hover disabled:opacity-50">
            {busy ? "…" : mode === "signup" ? "Create account →" : "Sign in →"}
          </button>
        </form>

        <div className="my-8 flex items-center gap-4">
          <span className="flex-1 h-px bg-border-light" />
          <span className="font-mono-label text-muted-foreground">or</span>
          <span className="flex-1 h-px bg-border-light" />
        </div>

        <button onClick={google} disabled={busy} className="w-full py-4 font-mono-label border-2 border-foreground invert-hover">
          Continue with Google
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="mt-10 font-mono-label text-muted-foreground underline-link self-start"
        >
          {mode === "signin" ? "No account? Create one" : "Have an account? Sign in"}
        </button>
      </div>

      <style>{`
        .ed-input {
          width: 100%;
          background: transparent;
          border: 0;
          border-bottom: 2px solid #000;
          padding: 0.75rem 0;
          font-family: var(--font-sans);
          font-size: 1.125rem;
          color: #000;
          outline: none;
        }
        .ed-input::placeholder { color: #525252; font-style: italic; }
        .ed-input:focus { border-bottom-width: 4px; padding-bottom: calc(0.75rem - 2px); }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="font-mono-label mb-3">{label}</div>
      {children}
    </label>
  );
}
