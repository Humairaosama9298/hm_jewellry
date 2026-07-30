import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { adminListCustomers } from "@/lib/orders.functions";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/admin/customers")({
  head: () => ({
    meta: [
      { title: "Customers — Admin — HM Jewellery" },
      { name: "description", content: "View customers at HM Jewellery." },
      { property: "og:title", content: "Customers — HM Jewellery" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Customers — HM Jewellery" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/admin/customers` }],
  }),
  component: AdminCustomers,
});

function AdminCustomers() {
  const fn = useServerFn(adminListCustomers);
  const { data } = useQuery({ queryKey: ["admin-customers"], queryFn: () => fn() });
  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl">Customers</h1>
      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/15 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {data?.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-serif">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.email}</td>
                <td className="px-4 py-3">{c.orderCount}</td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
