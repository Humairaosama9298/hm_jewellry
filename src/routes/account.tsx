import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMe } from "@/lib/auth.functions";
import { listMyOrders } from "@/lib/orders.functions";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Your account — HM Jewellery" }] }),
  component: AccountPage,
});

function AccountPage() {
  const getMeFn = useServerFn(getMe);
  const listOrdersFn = useServerFn(listMyOrders);
  const { data: user, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => getMeFn() });
  const { data: orders } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => listOrdersFn(),
    enabled: !!user,
  });

  if (isLoading) return <div className="mx-auto max-w-2xl px-4 py-24 text-center">Loading…</div>;
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-serif text-3xl">Please sign in</h1>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/auth/login" className="border border-ink bg-ink px-6 py-3 text-sm uppercase tracking-wider text-ivory">
            Sign in
          </Link>
          <Link to="/auth/register" className="border border-ink px-6 py-3 text-sm uppercase tracking-wider">
            Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-6">
      <p className="text-xs uppercase tracking-[0.3em] text-gold">Account</p>
      <h1 className="mt-2 font-serif text-4xl">Welcome, {user.name.split(" ")[0]}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>

      <section className="mt-12">
        <h2 className="mb-4 font-serif text-2xl">Your orders</h2>
        {!orders || orders.length === 0 ? (
          <p className="border border-dashed border-ink/30 bg-card p-8 text-center text-sm text-muted-foreground">
            You haven't placed any orders yet.
          </p>
        ) : (
          <ul className="space-y-4">
            {orders.map((o) => (
              <li key={o.id} className="border border-ink/20 bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
                  <div>
                    <p className="font-serif text-lg">Order #{o.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {new Date(o.createdAt).toLocaleDateString()} • {o.status}
                    </p>
                  </div>
                  <p className="text-lg">{formatPrice(o.total)}</p>
                </div>
                <ul className="mt-3 space-y-1 text-sm">
                  {o.items.map((i: { productName: string; quantity: number; priceAtPurchase: number }, idx: number) => (
                    <li key={idx} className="flex justify-between text-muted-foreground">
                      <span>
                        {i.productName} &times; {i.quantity}
                      </span>
                      <span>{formatPrice(i.priceAtPurchase * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
