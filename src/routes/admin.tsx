import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMe } from "@/lib/auth.functions";
import { SITE_URL as SITE } from "@/lib/config";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — HM Jewellery" },
      { name: "description", content: "HM Jewellery administration panel." },
      { property: "og:title", content: "Admin — HM Jewellery" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Admin — HM Jewellery" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/admin` }],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const router = useRouter();
  const getMeFn = useServerFn(getMe);
  const { data: user, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => getMeFn() });

  if (isLoading) return (
    <div className="min-h-screen bg-ivory">
      <div className="grid min-h-screen md:grid-cols-[220px_1fr]">
        <aside className="border-r border-ink/15 bg-card p-6">
          <Skeleton className="h-6 w-24" />
          <div className="mt-8 space-y-1">
            {[1,2,3,4,5,6].map((i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        </aside>
        <main className="p-8">
          <Skeleton className="h-8 w-48" />
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {[1,2,3,4].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="mt-8 h-72 w-full" />
          <Skeleton className="mt-8 h-48 w-full" />
        </main>
      </div>
    </div>
  );
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-md p-16 text-center">
        <h1 className="font-serif text-3xl">Admin access required</h1>
        <Link to="/auth/login" className="mt-6 inline-block underline">Sign in as admin</Link>
      </div>
    );
  }

  const nav = [
    { to: "/admin", label: "Overview" },
    { to: "/admin/products", label: "Products" },
    { to: "/admin/categories", label: "Categories" },
    { to: "/admin/orders", label: "Orders" },
    { to: "/admin/customers", label: "Customers" },
    { to: "/admin/contact-inquiries", label: "Contact Inquiries" },
  ] as const;

  return (
    <div className="min-h-screen bg-ivory">
      <div className="grid min-h-screen md:grid-cols-[220px_1fr]">
        <aside className="border-r border-ink/15 bg-card p-6">
          <Link to="/" className="font-serif text-xl">
            HM <span className="text-gold">Admin</span>
          </Link>
          <nav className="mt-8 space-y-1">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="block px-3 py-2 text-sm hover:bg-ink/5"
                activeProps={{ className: "bg-ink text-ivory hover:bg-ink" }}
                activeOptions={{ exact: n.to === "/admin" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <Link to="/" className="mt-8 block text-xs text-muted-foreground hover:text-ink">
            &larr; Back to store
          </Link>
        </aside>
        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}