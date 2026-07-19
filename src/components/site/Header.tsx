import { Link, useRouter } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShoppingBag, User, Menu, X } from "lucide-react";
import { useState } from "react";
import { getMe, logout } from "@/lib/auth.functions";
import { useCart } from "@/lib/cart-store";

export function Header() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const qc = useQueryClient();
  const getMeFn = useServerFn(getMe);
  const logoutFn = useServerFn(logout);
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => getMeFn(),
    staleTime: 60_000,
  });
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));

  const nav = [
    { to: "/shop", label: "Shop" },
    { to: "/shop/rings", label: "Rings" },
    { to: "/shop/necklaces", label: "Necklaces" },
    { to: "/shop/earrings", label: "Earrings" },
    { to: "/shop/watches", label: "Watches" },
    { to: "/about", label: "About" },
  ] as const;

  async function onLogout() {
    await logoutFn();
    await qc.invalidateQueries({ queryKey: ["me"] });
    router.navigate({ to: "/" });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink/15 bg-ivory/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link to="/" className="font-serif text-2xl tracking-wide">
          <span>HM</span> <span className="text-gold">Jewellery</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm uppercase tracking-wider hover:text-gold"
              activeProps={{ className: "text-gold" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="hidden items-center gap-3 text-sm md:flex">
              <Link to="/account" className="hover:text-gold">
                {user.name.split(" ")[0]}
              </Link>
              {user.role === "ADMIN" ? (
                <Link to="/admin" className="text-gold hover:underline">
                  Admin
                </Link>
              ) : null}
              <button onClick={onLogout} className="text-muted-foreground hover:text-ink">
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/auth/login"
              className="hidden text-sm hover:text-gold md:inline-flex md:items-center md:gap-1"
            >
              <User className="h-4 w-4" /> Sign in
            </Link>
          )}
          <Link to="/cart" className="relative" aria-label="Cart">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 ? (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-medium text-ink">
                {count}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-ink/15 bg-ivory px-4 py-3 md:hidden">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm uppercase tracking-wider"
            >
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/account" onClick={() => setOpen(false)} className="block py-2 text-sm">
                Account
              </Link>
              {user.role === "ADMIN" ? (
                <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 text-sm text-gold">
                  Admin
                </Link>
              ) : null}
              <button onClick={onLogout} className="block py-2 text-sm">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth/login" onClick={() => setOpen(false)} className="block py-2 text-sm">
              Sign in
            </Link>
          )}
        </nav>
      ) : null}
    </header>
  );
}
