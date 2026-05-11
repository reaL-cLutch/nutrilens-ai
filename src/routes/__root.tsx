import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="container-ed flex-1 flex items-center justify-center py-32">
        <div className="max-w-2xl">
          <div className="font-mono-label mb-6">Error · 404</div>
          <hr className="rule-thick mb-8" />
          <h1 className="font-display text-7xl md:text-9xl leading-none mb-8">Not<br /><em>Found.</em></h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-md">
            The page you requested does not exist on this server.
          </p>
          <Link to="/" className="inline-flex items-center gap-3 bg-foreground text-background px-8 py-4 font-mono-label invert-hover border-2 border-foreground">
            ← Return home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="min-h-screen flex items-center justify-center container-ed py-32">
      <div className="max-w-xl">
        <div className="font-mono-label mb-6">Error</div>
        <hr className="rule-thick mb-8" />
        <h1 className="font-display text-5xl md:text-7xl mb-6">Something<br /><em>broke.</em></h1>
        <p className="text-muted-foreground mb-8">{error.message || "An unexpected error occurred."}</p>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="bg-foreground text-background px-8 py-4 font-mono-label border-2 border-foreground invert-hover"
          >
            Try again →
          </button>
          <a href="/" className="px-8 py-4 font-mono-label border-2 border-foreground invert-hover">
            Home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NutriLens AI — Decode any food label" },
      { name: "description", content: "Editorial AI nutritionist. Scan any packaged food label and get an instant, personalized health verdict." },
      { property: "og:title", content: "NutriLens AI" },
      { property: "og:description", content: "Decode any packaged food. Instantly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,500;1,600;1,700;1,800;1,900&family=Source+Serif+4:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500;600&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="texture-lines">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 bg-foreground text-background px-6 py-3 font-mono-label">Skip to content</a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster theme="light" position="top-center" toastOptions={{ style: { borderRadius: 0, border: "2px solid #000", background: "#fff", color: "#000", fontFamily: "Source Serif 4, serif" } }} />
    </QueryClientProvider>
  );
}
