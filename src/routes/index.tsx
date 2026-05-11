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
      <div className="container-ed py-16 md:py-28">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-2 flex md:flex-col items-center md:items-start gap-4">
            <span className="font-mono-label">№ 001</span>
            <span className="hidden md:block w-px h-24 bg-foreground" />
            <span className="font-mono-label text-muted-foreground">Vol. I</span>
          </div>
          <div className="col-span-12 md:col-span-10">
            <div className="flex items-center gap-4 mb-8">
              <span className="w-12 h-12 border-2 border-foreground" />
              <hr className="rule-thick flex-1" />
            </div>
            <h1 className="font-display font-medium leading-[0.85] tracking-tighter">
              <span className="block text-6xl sm:text-7xl md:text-8xl lg:text-[10rem]">Eat.</span>
              <span className="block text-7xl sm:text-8xl md:text-9xl lg:text-[12rem] italic font-light">Decoded.</span>
            </h1>
            <div className="mt-12 grid md:grid-cols-2 gap-8 max-w-4xl">
              <p className="text-xl md:text-2xl leading-snug font-light">
                An <em>editorial</em> nutrition intelligence — built to translate the fine print on every package you buy into one honest verdict.
              </p>
              <div className="flex flex-col gap-4 md:items-end justify-end">
                <Link to="/login" className="inline-flex items-center gap-3 bg-foreground text-background px-8 py-4 font-mono-label border-2 border-foreground invert-hover w-fit">
                  Scan a label →
                </Link>
                <a href="#process" className="inline-flex items-center gap-3 px-8 py-4 font-mono-label border-2 border-foreground invert-hover w-fit">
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
      <div className="container-ed py-24 md:py-32 relative">
        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-3">
            <div className="font-mono-label mb-4">Manifesto · I</div>
            <h2 className="font-display text-4xl md:text-5xl italic">A pact with the eater.</h2>
          </div>
          <div className="md:col-span-8 md:col-start-5">
            <p className="text-xl md:text-2xl leading-relaxed dropcap font-light">
              Food labels were not written for you. They were written by lawyers, marketers, and food scientists for one another. NutriLens reads them <em>against</em> the grain — comparing every ingredient, claim and gram against WHO guidelines, FDA references and your own body.
            </p>
            <p className="text-lg md:text-xl leading-relaxed mt-8 text-muted-foreground">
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
    { n: "03", t: "Verdict", d: "A 0–5 star rating, an editorial summary, and — uniquely — a personal compatibility score for your goals and conditions." },
  ];
  return (
    <section id="process" className="border-b-2 border-foreground texture-diagonal">
      <div className="container-ed py-24 md:py-32 relative">
        <div className="flex items-end justify-between mb-16 gap-8">
          <div>
            <div className="font-mono-label mb-4">Process · II</div>
            <h2 className="font-display text-5xl md:text-7xl italic">Three frames.<br />One verdict.</h2>
          </div>
          <span className="hidden md:block font-mono-label text-muted-foreground">≈ 8 seconds</span>
        </div>
        <div className="grid md:grid-cols-3 border-2 border-foreground">
          {steps.map((s, i) => (
            <div key={s.n} className={`p-10 invert-hover bg-background ${i < 2 ? "md:border-r-2 border-foreground" : ""} ${i < 2 ? "border-b-2 md:border-b-0" : ""}`}>
              <div className="font-mono-label mb-8">Step {s.n}</div>
              <h3 className="font-display text-4xl mb-6">{s.t}</h3>
              <p className="text-lg leading-relaxed">{s.d}</p>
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
      <div className="container-ed py-24 md:py-32 relative">
        <div className="grid md:grid-cols-4 gap-8 md:gap-0">
          {stats.map((s, i) => (
            <div key={i} className={`md:px-8 ${i > 0 ? "md:border-l border-background/30" : ""}`}>
              <div className="font-display text-6xl md:text-7xl lg:text-8xl mb-4 leading-none">{s.v}</div>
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
      <div className="container-ed py-24 md:py-32">
        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <div className="font-mono-label mb-4">Specimen · III</div>
            <h2 className="font-display text-5xl italic mb-6">A Choco<br />Crunch<br />Cereal.</h2>
            <p className="text-muted-foreground">Verdict reproduced verbatim from the system, March 2026.</p>
          </div>
          <div className="md:col-span-8 border-2 border-foreground p-8 md:p-12">
            <div className="flex items-start justify-between flex-wrap gap-6 mb-8 pb-8 border-b border-border-light">
              <div>
                <div className="font-mono-label mb-2">Brand X</div>
                <h3 className="font-display text-4xl md:text-5xl">Choco Crunch</h3>
              </div>
              <div className="text-right">
                <div className="font-display text-7xl leading-none">2<span className="text-muted-foreground/40">/5</span></div>
                <div className="font-mono-label mt-2">Tier · Poor</div>
              </div>
            </div>
            <p className="dropcap text-lg leading-relaxed mb-8">
              Extremely high added sugar — 28g per 40g serving — and refined flour as the second listed ingredient. Marketing front-of-pack claims of "whole grain" disguise an ultra-processed core.
            </p>
            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              <div>
                <div className="font-mono-label mb-3 pb-2 border-b-2 border-foreground">In favour</div>
                <ul className="space-y-2 text-base">
                  <li className="border-b border-border-light pb-2">7g protein per serving</li>
                  <li className="border-b border-border-light pb-2">Some added vitamins</li>
                </ul>
              </div>
              <div>
                <div className="font-mono-label mb-3 pb-2 border-b-2 border-foreground">Against</div>
                <ul className="space-y-2 text-base">
                  <li className="border-b border-border-light pb-2 line-through decoration-foreground decoration-2">Added sugar 28g</li>
                  <li className="border-b border-border-light pb-2 line-through decoration-foreground decoration-2">Refined wheat flour</li>
                  <li className="border-b border-border-light pb-2 line-through decoration-foreground decoration-2">Palm oil</li>
                </ul>
              </div>
            </div>
            <div className="bg-foreground text-background p-6 -mx-8 -mb-8 md:-mx-12 md:-mb-12 mt-8">
              <div className="font-mono-label text-background/70 mb-2">Personal verdict · weight-loss · pre-diabetes</div>
              <div className="flex items-baseline gap-4">
                <span className="font-display text-6xl">22%</span>
                <span className="text-xl italic">— Avoid. Works against your goal.</span>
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
      <div className="container-ed py-24 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="font-display text-9xl md:text-[12rem] leading-none mb-4 select-none">"</div>
          <blockquote className="font-display italic text-3xl md:text-5xl leading-tight mb-8">
            I finally understand what I'm eating. It's the only health app I haven't deleted.
          </blockquote>
          <div className="inline-flex items-center gap-4">
            <span className="w-16 h-px bg-foreground" />
            <span className="font-mono-label">Iris N. · early reader</span>
            <span className="w-16 h-px bg-foreground" />
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="bg-foreground text-background texture-radial-light">
      <div className="container-ed py-32 md:py-48 text-center">
        <div className="font-mono-label text-background/70 mb-8">— Begin —</div>
        <h2 className="font-display text-6xl md:text-8xl lg:text-9xl italic mb-12 leading-none">
          Read what<br />you eat.
        </h2>
        <Link to="/login" className="inline-flex items-center gap-3 bg-background text-foreground px-12 py-5 font-mono-label border-2 border-background hover:bg-foreground hover:text-background transition-colors duration-100">
          Create your account →
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t-2 border-foreground">
      <div className="container-ed py-10 flex flex-wrap items-center justify-between gap-4">
        <div className="font-display text-lg">NutriLens<span className="italic font-light">/ai</span></div>
        <div className="font-mono-label text-muted-foreground">© MMXXVI · An editorial AI</div>
      </div>
    </footer>
  );
}
