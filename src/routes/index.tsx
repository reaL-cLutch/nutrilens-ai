import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, ScanLine, HeartPulse, ShieldCheck, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-radial-emerald">
      <Nav />
      <Hero />
      <HowItWorks />
      <Features />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <Link to="/" className="flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
          <ScanLine className="h-5 w-5 text-primary" />
        </div>
        <span className="font-display text-lg font-semibold tracking-tight">NutriLens<span className="text-primary"> AI</span></span>
      </Link>
      <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
        <a href="#how" className="hover:text-foreground">How it works</a>
        <a href="#features" className="hover:text-foreground">Features</a>
      </nav>
      <div className="flex items-center gap-2">
        <Link to="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
        <Link to="/login"><Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">Get started</Button></Link>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          AI nutritionist in your pocket
        </div>
        <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
          Finally understand <br />
          <span className="text-gradient">what you're eating.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
          Snap any food label. NutriLens AI decodes the ingredients, scores it 0–5 stars,
          and tells you — based on <em>your</em> body, goals, and health conditions —
          whether you should actually eat it.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/login">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
              Scan your first label <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <a href="#how">
            <Button size="lg" variant="outline" className="border-primary/30">How it works</Button>
          </a>
        </div>
      </div>

      <div className="relative mx-auto mt-16 max-w-4xl">
        <div className="glass rounded-3xl p-6 md:p-10">
          <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
            <div className="space-y-4">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Sample analysis</div>
              <div className="font-display text-2xl">Brand X — Choco Crunch Cereal</div>
              <div className="flex items-center gap-2">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`h-5 w-5 ${i <= 2 ? "fill-tier-poor text-tier-poor" : "text-muted-foreground/30"}`} />
                ))}
                <span className="ml-2 rounded-full bg-tier-poor/15 px-2.5 py-0.5 text-xs font-medium text-tier-poor">Poor</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Extremely high added sugar (28g per serving) and refined flour.
                Regular consumption may spike blood sugar and increase diabetes risk.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Chip color="bad">Added sugar 28g</Chip>
                <Chip color="bad">Refined wheat flour</Chip>
                <Chip color="bad">Palm oil</Chip>
                <Chip color="good">7g protein</Chip>
              </div>
            </div>
            <div className="rounded-2xl border border-primary/20 bg-surface/60 p-5">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Personalized for you</div>
              <div className="mt-2 flex items-baseline gap-2">
                <div className="font-display text-4xl text-tier-poor">22%</div>
                <div className="text-sm text-muted-foreground">match</div>
              </div>
              <p className="mt-3 text-sm">
                <strong className="text-foreground">Avoid.</strong> With your weight-loss
                goal and pre-diabetes, this product's glycemic load works against you.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>• Spikes glucose — bad for your goal</li>
                <li>• Low fiber, won't keep you full</li>
                <li>• Try plain oats or muesli instead</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Chip({ children, color }: { children: React.ReactNode; color: "good" | "bad" }) {
  const cls = color === "good"
    ? "bg-tier-excellent/15 text-tier-excellent ring-1 ring-tier-excellent/30"
    : "bg-tier-dangerous/15 text-tier-dangerous ring-1 ring-tier-dangerous/30";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{children}</span>;
}

function HowItWorks() {
  const steps = [
    { icon: ScanLine, title: "1. Snap the label", desc: "Take a photo of the front, ingredients, and nutrition table." },
    { icon: Sparkles, title: "2. AI decodes it", desc: "Our vision model extracts every ingredient and nutrient instantly." },
    { icon: HeartPulse, title: "3. Personal verdict", desc: "Get a star rating + 'Can YOU eat this?' tailored to your profile." },
  ];
  return (
    <section id="how" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="font-display text-3xl font-semibold md:text-5xl">How it works</h2>
      <p className="mt-3 max-w-xl text-muted-foreground">From confused to confident in three taps.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {steps.map(s => (
          <div key={s.title} className="glass rounded-2xl p-6">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-5 font-display text-xl">{s.title}</div>
            <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const features = [
    { title: "Plain-language analysis", desc: "Sugar, sodium, seed oils, additives — explained without the jargon." },
    { title: "Personalized to you", desc: "Diabetes, PCOS, weight-loss, gym — your profile shapes every verdict." },
    { title: "Marketing trap detector", desc: "Spots 'sugar-free', 'natural', 'low-fat' lies on the front of pack." },
    { title: "Ingredient risk engine", desc: "Each ingredient gets a research-backed safety score and explanation." },
    { title: "Saved scan history", desc: "Build a record of everything you eat. Spot patterns over time." },
    { title: "Backed by guidelines", desc: "WHO, FDA, and Nutri-Score logic combined with AI reasoning." },
  ];
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="font-display text-3xl font-semibold md:text-5xl">Built like a real nutritionist.</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map(f => (
          <div key={f.title} className="rounded-2xl border border-border/60 bg-surface/40 p-6 transition hover:border-primary/30">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <div className="mt-4 font-display text-lg">{f.title}</div>
            <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 flex justify-center">
        <Link to="/login">
          <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
            Start scanning free <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60 py-10 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} NutriLens AI · Educational use only — not medical advice.
    </footer>
  );
}
