import { createFileRoute, Link, Outlet, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { ScanLine, LayoutDashboard, History, User as UserIcon, LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      throw redirect({ to: "/login" });
    }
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

  const NavItem = ({ to, icon: Icon, label }: { to: string; icon: typeof LayoutDashboard; label: string }) => {
    const active = path === to || (to !== "/dashboard" && path.startsWith(to));
    return (
      <Link
        to={to}
        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
          active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
        }`}
      >
        <Icon className="h-4 w-4" />
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 lg:px-8">
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col justify-between rounded-2xl border border-border/60 bg-surface/50 p-4 md:flex">
          <div>
            <Link to="/" className="mb-8 flex items-center gap-2 px-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
                <ScanLine className="h-4 w-4 text-primary" />
              </div>
              <span className="font-display text-base font-semibold">NutriLens<span className="text-primary"> AI</span></span>
            </Link>

            <Link to="/scan/new">
              <Button className="mb-6 w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" /> New scan
              </Button>
            </Link>

            <nav className="space-y-1">
              <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
              <NavItem to="/history" icon={History} label="History" />
              <NavItem to="/profile" icon={UserIcon} label="Health profile" />
            </nav>
          </div>

          <div className="border-t border-border/60 pt-4">
            <div className="px-2 text-xs text-muted-foreground truncate">{user?.email}</div>
            <button onClick={signOut} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/40 hover:text-foreground">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </aside>

        {/* Mobile top bar */}
        <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between border-b border-border/60 bg-background/80 px-4 py-3 backdrop-blur">
          <Link to="/" className="flex items-center gap-2">
            <ScanLine className="h-5 w-5 text-primary" />
            <span className="font-display font-semibold">NutriLens AI</span>
          </Link>
          <Link to="/scan/new"><Button size="sm" className="bg-primary text-primary-foreground"><Plus className="h-4 w-4" /></Button></Link>
        </div>

        <main className="min-w-0 flex-1 pt-14 md:pt-0">
          <Outlet />
          {/* Mobile bottom nav */}
          <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-3 border-t border-border/60 bg-background/90 backdrop-blur">
            <Link to="/dashboard" className="flex flex-col items-center gap-1 py-3 text-xs"><LayoutDashboard className="h-4 w-4" />Home</Link>
            <Link to="/history" className="flex flex-col items-center gap-1 py-3 text-xs"><History className="h-4 w-4" />History</Link>
            <Link to="/profile" className="flex flex-col items-center gap-1 py-3 text-xs"><UserIcon className="h-4 w-4" />Profile</Link>
          </nav>
        </main>
      </div>
    </div>
  );
}
