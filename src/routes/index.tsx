import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div id="main" className="bg-background text-foreground">
      <Nav />
      <Hero />
      <Manifesto />
      <HowItWorks />
      <Stats />
      <Sample />
      <Testimonial />
      <FinalCTA />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="border-b-2 border-foreground">
      <div className="container-ed flex items-center justify-between py-5">
        <Link to="/" className="font-display text-xl font-bold tracking-tight">
          NutriLens<span className="italic font-light">/ai</span>
        </Link>
        <nav className="hidden md:flex items-center gap-10 font-mono-label">
          <a href="#manifesto" className="underline-link">Manifesto</a>
          <a href="#process" className="underline-link">Process</a>
          <a href="#sample" className="underline-link">Sample</a>
        </nav>
        <div className="flex items-center gap-4">
          <Link to="/login" className="font-mono-label hidden sm:inline-block underline-link">Sign in</Link>
          <Link to="/login" className="bg-foreground text-background px-5 py-3 font-mono-label border-2 border-foreground invert-hover">
            Begin →
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="border-b-2 border-foreground">
      <div className="container-ed py-12 md:py-20">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-2 flex md:flex-col items-center md:items-start gap-3">
            <span className="font-mono-label">№ 001</span>
            <span className="hidden md:block w-px h-16 bg-foreground" />
            <span className="font-mono-label text-muted-foreground">Vol. I</span>
          </div>
          <div className="col-span-12 md:col-span-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-8 border-2 border-foreground" />
              <hr className="rule-thick flex-1" />
            </div>
            <h1 className="font-display font-medium leading-[0.9] tracking-tighter">
              <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-8xl">Eat.</span>
              <span className="block text-6xl sm:text-7xl md:text-8xl lg:text-9xl italic font-light">Decoded.</span>
            </h1>
            <div className="mt-8 grid md:grid-cols-2 gap-6 max-w-3xl">
              <p className="text-base md:text-lg leading-relaxed font-light">
                An <em>editorial</em> nutrition intelligence — built to translate the fine print on every package you buy into one honest verdict.
              </p>
              <div className="flex flex-col gap-3 md:items-end justify-end">
                <Link to="/login" className="inline-flex items-center gap-3 bg-foreground text-background px-6 py-3 font-mono-label border-2 border-foreground invert-hover w-fit">
                  Scan a label →
                </Link>
                <a href="#process" className="inline-flex items-center gap-3 px-6 py-3 font-mono-label border-2 border-foreground invert-hover w-fit">
                  Read the process
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Manifesto() {
  return (
    <section id="manifesto" className="border-b-2 border-foreground texture-grid">
      <div className="container-ed py-16 md:py-20 relative">
        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-3">
            <div className="font-mono-label mb-3">Manifesto · I</div>
            <h2 className="font-display text-2xl md:text-3xl italic">A pact with the eater.</h2>
          </div>
          <div className="md:col-span-8 md:col-start-5">
            <p className="text-base md:text-lg leading-relaxed dropcap font-light">
              Food labels were not written for you. They were written by lawyers, marketers, and food scientists for one another. NutriLens reads them <em>against</em> the grain — comparing every ingredient, claim and gram against WHO guidelines, FDA references and your own body.
            </p>
            <p className="text-sm md:text-base leading-relaxed mt-5 text-muted-foreground">
              No accent colors. No persuasion. No ads. Just a verdict, in plain serif, on whether the thing in your hand is worth eating.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Photograph", d: "Snap the front, ingredients, and nutrition table. Three frames is enough." },
    { n: "02", t: "Decode", d: "Vision OCR transcribes the panel; an analyzer cross-checks every ingredient against published health science." },
    { n: "03", t: "Verdict", d: "A 0–5 star rating, an editorial summary, and a personal compatibility score for your goals and conditions." },
  ];
  return (
    <section id="process" className="border-b-2 border-foreground texture-diagonal">
      <div className="container-ed py-16 md:py-20 relative">
        <div className="flex items-end justify-between mb-10 gap-6">
          <div>
            <div className="font-mono-label mb-3">Process · II</div>
            <h2 className="font-display text-3xl md:text-5xl italic leading-tight">Three frames.<br />One verdict.</h2>
          </div>
          <span className="hidden md:block font-mono-label text-muted-foreground">≈ 8 seconds</span>
        </div>
        <div className="grid md:grid-cols-3 border-2 border-foreground">
          {steps.map((s, i) => (
            <div key={s.n} className={`p-6 md:p-8 invert-hover bg-background ${i < 2 ? "md:border-r-2 border-foreground" : ""} ${i < 2 ? "border-b-2 md:border-b-0" : ""}`}>
              <div className="font-mono-label mb-5">Step {s.n}</div>
              <h3 className="font-display text-2xl md:text-3xl mb-3">{s.t}</h3>
              <p className="text-sm md:text-base leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    { v: "12k+", l: "Ingredients catalogued" },
    { v: "0", l: "Accent colors" },
    { v: "<8s", l: "Average verdict time" },
    { v: "5★", l: "From whole-food to dangerous" },
  ];
  return (
    <section className="bg-foreground text-background border-b-2 border-foreground texture-vertical-light relative">
      <div className="container-ed py-16 md:py-20 relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0">
          {stats.map((s, i) => (
            <div key={i} className={`md:px-6 ${i > 0 ? "md:border-l border-background/30" : ""}`}>
              <div className="font-display text-4xl md:text-5xl lg:text-6xl mb-2 leading-none">{s.v}</div>
              <div className="font-mono-label text-background/70">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Sample() {
  return (
    <section id="sample" className="border-b-2 border-foreground">
      <div className="container-ed py-16 md:py-20">
        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-4">
            <div className="font-mono-label mb-3">Specimen · III</div>
            <h2 className="font-display text-3xl md:text-4xl italic mb-3 leading-tight">A Choco<br />Crunch<br />Cereal.</h2>
            <p className="text-sm text-muted-foreground">Verdict reproduced verbatim from the system, March 2026.</p>
          </div>
          <div className="md:col-span-8 border-2 border-foreground p-6 md:p-8">
            <div className="flex items-start justify-between flex-wrap gap-4 mb-6 pb-6 border-b border-border-light">
              <div>
                <div className="font-mono-label mb-1">Brand X</div>
                <h3 className="font-display text-2xl md:text-3xl">Choco Crunch</h3>
              </div>
              <div className="text-right">
                <div className="font-display text-5xl leading-none">2<span className="text-muted-foreground/40 text-2xl">/5</span></div>
                <div className="font-mono-label mt-1">Tier · Poor</div>
              </div>
            </div>
            <p className="dropcap text-base leading-relaxed mb-6">
              Extremely high added sugar — 28g per 40g serving — and refined flour as the second listed ingredient. Marketing front-of-pack claims of "whole grain" disguise an ultra-processed core.
            </p>
            <div className="grid sm:grid-cols-2 gap-5 mb-6">
              <div>
                <div className="font-mono-label mb-2 pb-2 border-b-2 border-foreground">In favour</div>
                <ul className="space-y-1 text-sm">
                  <li className="border-b border-border-light pb-2">7g protein per serving</li>
                  <li className="border-b border-border-light pb-2">Some added vitamins</li>
                </ul>
              </div>
              <div>
                <div className="font-mono-label mb-2 pb-2 border-b-2 border-foreground">Against</div>
                <ul className="space-y-1 text-sm">
                  <li className="border-b border-border-light pb-2 line-through decoration-foreground decoration-2">Added sugar 28g</li>
                  <li className="border-b border-border-light pb-2 line-through decoration-foreground decoration-2">Refined wheat flour</li>
                  <li className="border-b border-border-light pb-2 line-through decoration-foreground decoration-2">Palm oil</li>
                </ul>
              </div>
            </div>
            <div className="bg-foreground text-background p-5 -mx-6 -mb-6 md:-mx-8 md:-mb-8 mt-6">
              <div className="font-mono-label text-background/70 mb-1">Personal verdict · weight-loss · pre-diabetes</div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display text-4xl">22%</span>
                <span className="text-base italic">— Avoid. Works against your goal.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonial() {
  return (
    <section className="border-b-2 border-foreground">
      <div className="container-ed py-16 md:py-20">
        <div className="max-w-3xl mx-auto text-center">
          <div className="font-display text-7xl md:text-8xl leading-none mb-2 select-none">"</div>
          <blockquote className="font-display italic text-2xl md:text-3xl leading-tight mb-6">
            I finally understand what I'm eating. It's the only health app I haven't deleted.
          </blockquote>
          <div className="inline-flex items-center gap-3">
            <span className="w-10 h-px bg-foreground" />
            <span className="font-mono-label">Iris N. · early reader</span>
            <span className="w-10 h-px bg-foreground" />
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="bg-foreground text-background texture-radial-light">
      <div className="container-ed py-20 md:py-28 text-center">
        <div className="font-mono-label text-background/70 mb-5">— Begin —</div>
        <h2 className="font-display text-4xl md:text-6xl lg:text-7xl italic mb-8 leading-[0.95]">
          Read what<br />you eat.
        </h2>
        <Link to="/login" className="inline-flex items-center gap-3 bg-background text-foreground px-8 py-4 font-mono-label border-2 border-background hover:bg-foreground hover:text-background transition-colors duration-100">
          Create your account →
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t-2 border-foreground">
      <div className="container-ed py-6 flex flex-wrap items-center justify-between gap-3">
        <div className="font-display text-base">NutriLens<span className="italic font-light">/ai</span></div>
        <div className="font-mono-label text-muted-foreground">© MMXXVI · An editorial AI</div>
      </div>
    </footer>
  );
}
