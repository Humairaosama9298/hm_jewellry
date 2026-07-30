import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { adminStats } from "@/lib/orders.functions";
import { formatPrice } from "@/lib/format";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { SITE_URL as SITE } from "@/lib/config";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Admin — HM Jewellery" },
      { name: "description", content: "Admin dashboard for HM Jewellery." },
      { property: "og:title", content: "Dashboard — HM Jewellery" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Dashboard — HM Jewellery" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/admin` }],
  }),
  component: AdminOverview,
});

function AdminOverview() {
  const fn = useServerFn(adminStats);
  const { data, isLoading } = useQuery({ queryKey: ["admin-stats"], queryFn: () => fn() });
  if (isLoading || !data) return (
    <div>
      <Skeleton className="h-8 w-32" />
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        {[1,2,3,4].map((i) => (
          <div key={i} className="border border-ink/15 bg-card p-6">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-2 h-8 w-24" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-8 h-80 w-full" />
      <Skeleton className="mt-8 h-48 w-full" />
    </div>
  );

  const stats = [
    { label: "Revenue", value: formatPrice(data.totalRevenue) },
    { label: "Orders", value: data.totalOrders },
    { label: "Products", value: data.productCount },
    { label: "Customers", value: data.customerCount },
  ];

  return (
    <div>
      <h1 className="font-serif text-3xl">Overview</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border border-ink/15 bg-card p-6">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
            <p className="mt-2 font-serif text-3xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 border border-ink/15 bg-card p-6">
        <h2 className="font-serif text-xl">Revenue — last 14 days</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.revenueByDay}>
              <XAxis dataKey="date" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="var(--gold)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-8 border border-ink/15 bg-card p-6">
        <h2 className="font-serif text-xl">Low stock</h2>
        {data.lowStock.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">All pieces are well stocked.</p>
        ) : (
          <ul className="mt-3 divide-y divide-ink/10 text-sm">
            {data.lowStock.map((p: { id: string; name: string; stockQuantity: number }) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>{p.name}</span>
                <span className="text-muted-foreground">{p.stockQuantity} in stock</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
