import { Link, useRouter } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShoppingBag, User, Menu, X, ChevronDown } from "lucide-react";
import { useState } from "react";
import { getMe, logout } from "@/lib/auth.functions";
import { useCart } from "@/lib/cart-store";
import { listCategories } from "@/lib/products.functions";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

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

  const [shopOpen, setShopOpen] = useState(false);
  const listCategoriesFn = useServerFn(listCategories);
  const { data: categoryList } = useQuery({
    queryKey: ["categories"],
    queryFn: () => listCategoriesFn(),
    staleTime: 60_000,
  });

  const nav = [
    { to: "/shop", params: {} as const, label: "Shop" },
    { to: "/shop/$category", params: { category: "rings" } as const, label: "Rings" },
    { to: "/shop/$category", params: { category: "necklaces" } as const, label: "Necklaces" },
    { to: "/shop/$category", params: { category: "earrings" } as const, label: "Earrings" },
    { to: "/shop/$category", params: { category: "watches" } as const, label: "Watches" },
    { to: "/about", params: {} as const, label: "About HM" },
  ] as const;

  const isShopPage = router.state.location.pathname.startsWith("/shop");

  async function onLogout() {
    await logoutFn();
    await qc.invalidateQueries({ queryKey: ["me"] });
    router.navigate({ to: "/" });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink/15 bg-ivory/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6 lg:h-20">
        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link to="/" className="flex-shrink-0">
          <img
            src="/images/logo.png"
            alt="HM Jewellery Logo"
            className="h-10 w-auto md:h-14"
          />
        </Link>

        <nav className="hidden items-center gap-x-8 md:flex">
          <DropdownMenu open={shopOpen} onOpenChange={setShopOpen}>
            <DropdownMenuTrigger asChild>
              <button
                className={`flex items-center gap-1 text-sm uppercase tracking-widest transition-colors duration-200 hover:text-gold ${
                  isShopPage ? "text-gold" : "text-ink/80"
                }`}
              >
                Shop
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    shopOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-56 rounded-xl border-ink/15 bg-ivory p-2 shadow-2xl"
            >
              <DropdownMenuItem
                onClick={() => {
                  router.navigate({ to: "/shop" });
                  setShopOpen(false);
                }}
                className="cursor-pointer rounded-lg px-3 py-2.5 text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200 focus:bg-gold/10 focus:text-gold data-[highlighted]:bg-gold/10 data-[highlighted]:text-gold"
              >
                All Categories
              </DropdownMenuItem>
              <div className="-mx-2 my-1 h-px bg-ink/10" />
              {categoryList?.map((cat) => (
                <DropdownMenuItem
                  key={cat.id}
                  onClick={() => {
                    router.navigate({
                      to: "/shop/$category",
                      params: { category: cat.slug },
                    });
                    setShopOpen(false);
                  }}
                  className="cursor-pointer rounded-lg px-3 py-2.5 text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200 focus:bg-gold/10 focus:text-gold data-[highlighted]:bg-gold/10 data-[highlighted]:text-gold"
                >
                  {cat.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {nav.slice(1).map((n) => (
            <Link
              key={n.label}
              to={n.to}
              params={n.params}
              className="text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200 hover:text-gold"
              activeProps={{ className: "text-gold" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="hidden items-center gap-5 md:flex">
              <Link
                to="/account"
                className="text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200 hover:text-gold"
              >
                {user.name.split(" ")[0]}
              </Link>
              {user.role === "ADMIN" ? (
                <Link
                  to="/admin"
                  className="text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200 hover:text-gold"
                >
                  Admin
                </Link>
              ) : null}
              <button
                onClick={onLogout}
                className="whitespace-nowrap text-sm uppercase tracking-widest text-ink/50 transition-colors duration-200 hover:text-ink"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/auth/login"
              className="hidden text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200 hover:text-gold md:inline-flex md:items-center md:gap-1.5"
            >
              <User className="h-4 w-4" /> Sign in
            </Link>
          )}
          <Link to="/cart" className="relative transition-colors duration-200 hover:text-gold" aria-label="Cart">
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
        <nav className="border-t border-ink/15 bg-ivory px-4 py-4 md:hidden">
          {nav.map((n) => (
            <Link
              key={n.label}
              to={n.to}
              params={n.params}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200"
            >
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link
                to="/account"
                onClick={() => setOpen(false)}
                className="block py-2 text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200"
              >
                {user.name.split(" ")[0]}
              </Link>
              {user.role === "ADMIN" ? (
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200"
                >
                  Admin
                </Link>
              ) : null}
              <button
                onClick={onLogout}
                className="block whitespace-nowrap py-2 text-sm uppercase tracking-widest text-ink/50 transition-colors duration-200"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/auth/login"
              onClick={() => setOpen(false)}
              className="block py-2 text-sm uppercase tracking-widest text-ink/80 transition-colors duration-200"
            >
              Sign in
            </Link>
          )}
        </nav>
      ) : null}
    </header>
  );
}
