import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { adminListOrders, adminUpdateOrderStatus, adminUpdatePaymentStatus } from "@/lib/orders.functions";
import { formatPrice } from "@/lib/format";
import { SITE_URL as SITE } from "@/lib/config";

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED"] as const;

export const Route = createFileRoute("/admin/orders")({
  head: () => ({
    meta: [
      { title: "Orders — Admin — HM Jewellery" },
      { name: "description", content: "Manage orders at HM Jewellery." },
      { property: "og:title", content: "Orders — HM Jewellery" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Orders — HM Jewellery" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/admin/orders` }],
  }),
  component: AdminOrders,
});

function AdminOrders() {
  const qc = useQueryClient();
  const listFn = useServerFn(adminListOrders);
  const updateFn = useServerFn(adminUpdateOrderStatus);
  const updatePaymentFn = useServerFn(adminUpdatePaymentStatus);
  const { data: orders } = useQuery({ queryKey: ["admin-orders"], queryFn: () => listFn() });

  async function update(id: string, status: typeof STATUSES[number]) {
    try {
      await updateFn({ data: { id, status } });
      toast.success("Order status updated");
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Update failed");
    }
  }

  async function updatePayment(id: string, paymentStatus: typeof PAYMENT_STATUSES[number]) {
    try {
      await updatePaymentFn({ data: { id, paymentStatus } });
      toast.success("Payment status updated");
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Update failed");
    }
  }

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl">Orders</h1>
      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/15 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Payment Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {orders?.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</td>
                <td className="px-4 py-3">
                  <div>{o.customerName}</div>
                  <div className="text-xs text-muted-foreground">{o.customerEmail}</div>
                </td>
                <td className="px-4 py-3">{o.itemCount}</td>
                <td className="px-4 py-3">{formatPrice(o.total)}</td>
                <td className="px-4 py-3 text-xs uppercase">{o.paymentMethod}</td>
                <td className="px-4 py-3">
                  <select
                    value={o.paymentStatus}
                    onChange={(e) => updatePayment(o.id, e.target.value as any)}
                    className="border border-ink/30 bg-ivory px-2 py-1 text-xs"
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <select
                    value={o.status}
                    onChange={(e) => update(o.id, e.target.value as any)}
                    className="border border-ink/30 bg-ivory px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
