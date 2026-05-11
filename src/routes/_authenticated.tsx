import { createFileRoute, Link, Outlet, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/login" });
  },
  component: AuthLayout,
});

function AuthLayout() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const NavItem = ({ to, label, num }: { to: string; label: string; num: string }) => {
    const active = path === to || (to !== "/dashboard" && path.startsWith(to));
    return (
      <Link to={to} className={`block px-4 py-3 border-b border-border-light invert-hover ${active ? "bg-foreground text-background" : ""}`}>
        <div className="flex items-baseline gap-3">
          <span className="font-mono-label opacity-60">{num}</span>
          <span className="font-display text-lg">{label}</span>
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-background grid md:grid-cols-[18rem_1fr]">
      <aside className="md:sticky md:top-0 md:h-screen border-b-2 md:border-b-0 md:border-r-2 border-foreground flex flex-col">
        <div className="p-6 border-b-2 border-foreground">
          <Link to="/" className="font-display text-xl">NutriLens<span className="italic font-light">/ai</span></Link>
          <div className="font-mono-label text-muted-foreground mt-1">Dossier</div>
        </div>
        <div className="p-4 border-b-2 border-foreground">
          <Link to="/scan/new" className="block w-full text-center bg-foreground text-background px-4 py-4 font-mono-label border-2 border-foreground invert-hover">
            + New scan
          </Link>
        </div>
        <nav className="flex-1">
          <NavItem to="/dashboard" label="Overview" num="01" />
          <NavItem to="/history" label="Archive" num="02" />
          <NavItem to="/profile" label="Profile" num="03" />
        </nav>
        <div className="p-4 border-t-2 border-foreground">
          <div className="font-mono-label text-muted-foreground mb-2 truncate">{user?.email}</div>
          <button onClick={signOut} className="font-mono-label underline-link">Sign out →</button>
        </div>
      </aside>
      <main id="main" className="min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
