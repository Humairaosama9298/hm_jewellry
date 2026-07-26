import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMe } from "@/lib/auth.functions";

const SITE = "https://hmjewellery.pk";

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

  if (isLoading) return <div className="p-10">Loading…</div>;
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