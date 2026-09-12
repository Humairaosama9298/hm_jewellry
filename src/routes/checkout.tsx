import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { getMe } from "@/lib/auth.functions";
import { createOrder } from "@/lib/orders.functions";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { SITE_URL as SITE } from "@/lib/config";
import { Skeleton } from "@/components/ui/skeleton";
import { listAddresses } from "@/lib/addresses.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — HM Jewellery" },
      {
        name: "description",
        content: "Complete your jewellery purchase at HM Jewellery. Secure checkout with Cash on Delivery.",
      },
      { property: "og:title", content: "Checkout — HM Jewellery" },
      {
        property: "og:description",
        content: "Complete your jewellery purchase at HM Jewellery.",
      },
      { property: "og:url", content: `${SITE}/checkout` },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Checkout — HM Jewellery" },
      {
        name: "twitter:description",
        content: "Complete your jewellery purchase at HM Jewellery.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE}/checkout` }],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const router = useRouter();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const getMeFn = useServerFn(getMe);
  const { data: user, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => getMeFn() });
  const createOrderFn = useServerFn(createOrder);
  const listAddrFn = useServerFn(listAddresses);
  const { data: addresses } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => listAddrFn(),
    enabled: !!user,
  });

  const [submitting, setSubmitting] = useState(false);
  const [selectedAddrId, setSelectedAddrId] = useState("");
  const [placedOrder, setPlacedOrder] = useState<{
    id: string;
    total: number;
    paymentMethod: string;
    paymentStatus: string;
    customerName: string;
    phone: string;
    address: string;
    city: string;
  } | null>(null);

  const [form, setForm] = useState({
    fullName: user?.name ?? "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Pakistan",
  });

  useEffect(() => {
    if (user?.name && !form.fullName) {
      setForm((prev) => ({ ...prev, fullName: user.name }));
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <Skeleton className="mb-8 h-9 w-40" />
        <div className="grid gap-12 md:grid-cols-[1fr_360px]">
          <div className="space-y-8">
            <section>
              <Skeleton className="mb-4 h-7 w-24" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-10 sm:col-span-2" />
                <Skeleton className="h-10 sm:col-span-2" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            </section>
            <section>
              <Skeleton className="mb-4 h-7 w-20" />
              <Skeleton className="h-16 w-full" />
            </section>
          </div>
          <aside className="border border-ink/20 bg-card p-6">
            <Skeleton className="h-6 w-28" />
            <div className="mt-4 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <Skeleton className="mt-4 h-px w-full" />
            <Skeleton className="mt-4 h-5 w-full" />
            <Skeleton className="mt-6 h-12 w-full" />
          </aside>
        </div>
      </div>
    );
  }
  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <div className="border border-gold/40 bg-card p-8 md:p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold/10 text-gold">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Order Confirmed</p>
          <h1 className="mt-2 font-serif text-3xl md:text-4xl">Thank you for your order</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Your order <span className="font-mono font-medium text-ink">#{placedOrder.id.slice(0, 8).toUpperCase()}</span> has been placed successfully.
          </p>

          <div className="mt-8 divide-y divide-ink/10 border-y border-ink/15 text-left text-sm">
            <div className="flex justify-between py-3">
              <span className="text-muted-foreground">Recipient</span>
              <span className="font-medium">{placedOrder.customerName}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-muted-foreground">Phone number</span>
              <span className="font-medium">{placedOrder.phone}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-muted-foreground">Delivery address</span>
              <span className="font-medium text-right">{placedOrder.address}, {placedOrder.city}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-muted-foreground">Payment method</span>
              <span className="font-medium">Cash on Delivery</span>
            </div>
            <div className="flex justify-between py-3 font-medium text-base">
              <span>Total amount</span>
              <span className="text-gold">{formatPrice(placedOrder.total)}</span>
            </div>
          </div>

          <p className="mt-6 text-xs text-muted-foreground">
            We will contact you at <span className="font-medium text-ink">{placedOrder.phone}</span> to confirm your delivery.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/shop"
              className="border border-ink bg-ink px-8 py-3 text-sm uppercase tracking-wider text-ivory hover:bg-transparent hover:text-ink transition-colors"
            >
              Continue shopping
            </Link>
            {user ? (
              <Link
                to="/account"
                className="border border-ink/30 px-6 py-3 text-sm uppercase tracking-wider hover:border-ink transition-colors"
              >
                View in account
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-serif text-3xl">Your bag is empty</h1>
        <Link to="/shop" className="mt-6 inline-block underline">Continue shopping</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await createOrderFn({
        data: {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: form,
          paymentMethod: "COD",
        },
      });
      clear();
      setPlacedOrder({
        id: order.id,
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        customerName: form.fullName,
        phone: form.phone,
        address: form.line1,
        city: form.city,
      });
      toast.success("Order placed successfully");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not place order");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <h1 className="mb-8 font-serif text-4xl">Checkout</h1>
      <form onSubmit={submit} className="grid gap-12 md:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-4 font-serif text-2xl">Shipping</h2>
            {!user ? (
              <div className="mb-6 flex items-center justify-between border border-ink/10 bg-ivory p-4 text-xs text-muted-foreground">
                <span>Ordering as guest. No account required.</span>
                <Link to="/auth/login" className="font-medium text-ink underline hover:text-gold">
                  Sign in
                </Link>
              </div>
            ) : null}
            {addresses && addresses.length > 0 ? (
              <div className="mb-6">
                <label className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
                  Saved address
                </label>
                <select
                  value={selectedAddrId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedAddrId(id);
                    const a = addresses.find((addr) => addr.id === id);
                    if (a) {
                      setForm({
                        ...form,
                        line1: a.line1,
                        line2: a.line2 ?? "",
                        city: a.city,
                        state: a.state,
                        postalCode: a.postalCode,
                        country: a.country,
                      });
                    }
                  }}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2 text-sm outline-none focus:border-gold"
                >
                  <option value="">Select a saved address</option>
                  {addresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.line1}, {a.city}, {a.state} {a.postalCode}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Full name"
                v={form.fullName}
                on={(v) => setForm({ ...form, fullName: v })}
                placeholder="e.g. Ayesha Khan"
              />
              <Field
                label="Phone number"
                v={form.phone}
                on={(v) => setForm({ ...form, phone: v })}
                type="tel"
                placeholder="e.g. 0300 1234567"
              />
              <Field
                label="Street address"
                v={form.line1}
                on={(v) => setForm({ ...form, line1: v })}
                className="sm:col-span-2"
                placeholder="House / Flat #, Street address, Area"
              />
              <Field
                label="Address line 2 (optional)"
                v={form.line2}
                on={(v) => setForm({ ...form, line2: v })}
                required={false}
                className="sm:col-span-2"
                placeholder="Apartment, suite, landmark (optional)"
              />
              <Field
                label="City"
                v={form.city}
                on={(v) => setForm({ ...form, city: v })}
                placeholder="e.g. Karachi"
              />
              <Field
                label="State / Province (optional)"
                v={form.state}
                on={(v) => setForm({ ...form, state: v })}
                required={false}
                placeholder="e.g. Sindh"
              />
              <Field
                label="Postal code (optional)"
                v={form.postalCode}
                on={(v) => setForm({ ...form, postalCode: v })}
                required={false}
                placeholder="e.g. 75340"
              />
              <Field
                label="Country"
                v={form.country}
                on={(v) => setForm({ ...form, country: v })}
              />
            </div>
          </section>
          <section>
            <h2 className="mb-4 font-serif text-2xl">Payment</h2>
            <div className="border border-ink/20 bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-gold bg-gold/10">
                  <div className="h-2 w-2 rounded-full bg-gold" />
                </div>
                <div>
                  <p className="font-medium text-ink">Cash on Delivery</p>
                  <p className="text-xs text-muted-foreground">Pay when your order arrives.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
        <aside className="h-fit border border-ink/20 bg-card p-6">
          <h3 className="font-serif text-xl">Your order</h3>
          <ul className="mt-4 space-y-3 border-b border-ink/15 pb-4 text-sm">
            {items.map((i) => (
              <li key={i.productId} className="flex justify-between gap-2">
                <span>
                  {i.name}{" "}
                  <span className="text-muted-foreground">&times; {i.quantity}</span>
                </span>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between font-medium">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full border border-ink bg-ink py-3 text-sm uppercase tracking-widest text-ivory hover:bg-transparent hover:text-ink disabled:opacity-50"
          >
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  v,
  on,
  required = true,
  className = "",
  type = "text",
  placeholder = "",
}: {
  label: string;
  v: string;
  on: (v: string) => void;
  required?: boolean;
  className?: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <input
        type={type}
        value={v}
        onChange={(e) => on(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="w-full border border-ink/30 bg-ivory px-3 py-2 outline-none focus:border-gold placeholder:text-muted-foreground/50 text-ink"
      />
    </label>
  );
}
