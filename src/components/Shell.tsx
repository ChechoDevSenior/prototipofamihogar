import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingCart, Leaf, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { AuthScreen } from "@/components/AuthScreen";

const links = [
  { to: "/", label: "Catálogo" },
  { to: "/carrito", label: "Carrito" },
  { to: "/pedidos", label: "Mis pedidos" },
  { to: "/pqrs", label: "PQRS" },
  { to: "/admin", label: "Administrador" },
  { to: "/ciclo", label: "Ciclo del prototipo" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const { cart, loaded, currentUser, set } = useStore();
  const navigate = useNavigate();
  const count = cart.reduce((s, c) => s + c.qty, 0);
  if (!loaded) return <div className="min-h-screen" />;
  if (!currentUser) return <AuthScreen />;
  const logout = () => {
    set((s) => ({ ...s, session: null }));
    navigate({ to: "/", replace: true });
  };
  return (
    <div className="min-h-screen">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:py-3">
          <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
            <Leaf className="h-6 w-6" /> FamiHogar
          </Link>
          <nav className="no-scrollbar fade-end order-last -mx-4 flex w-full flex-nowrap gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:w-auto sm:flex-1 sm:overflow-visible sm:px-0 sm:pb-0 sm:fade-end-none">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-base text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
                activeProps={{ className: "bg-secondary text-secondary-foreground font-semibold" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <span className="ml-auto max-w-28 truncate text-sm font-semibold text-muted-foreground sm:max-w-none">Hola, {currentUser.nombres}</span>
          <Link to="/carrito" className="relative rounded-full bg-primary p-2.5 text-primary-foreground" aria-label="Ver carrito">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 text-sm font-bold text-accent-foreground">
                {count}
              </span>
            )}
          </Link>
          <button onClick={logout} className="rounded-full border p-2.5 hover:bg-secondary" aria-label="Cerrar sesión" title="Cerrar sesión">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Prototipo funcional · Proyecto de Software · Corporación Universitaria Iberoamericana · 2026
      </footer>
    </div>
  );
}

export const card = "rounded-2xl border bg-card p-5 shadow-soft";
export const btn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-base font-semibold hover:bg-secondary";
export const input = "w-full rounded-xl border border-input bg-card px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-ring";
