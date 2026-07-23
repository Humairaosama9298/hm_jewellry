import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { getMe } from "@/lib/auth.functions";
import { createOrder } from "@/lib/orders.functions";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

const PAYMENT_METHODS = [
  { value: "COD", label: "Cash on Delivery", description: "Pay when your order arrives." },
  { value: "JAZZCASH", label: "JazzCash", description: "Send payment via JazzCash." },
  { value: "EASYPAISA", label: "Easypaisa", description: "Send payment via Easypaisa." },
  { value: "BANK_TRANSFER", label: "Bank Transfer", description: "Direct bank transfer." },
] as const;

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — HM Jewellery" }] }),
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

  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");
  const [form, setForm] = useState({
    fullName: user?.name ?? "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Pakistan",
  });

  if (isLoading) {
    return <div className="mx-auto max-w-md px-4 py-24 text-center">Loading…</div>;
  }
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-serif text-3xl">Please sign in to check out</h1>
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
          paymentMethod: paymentMethod as "COD" | "JAZZCASH" | "EASYPAISA" | "BANK_TRANSFER",
        },
      });
      clear();
      toast.success("Order placed");
      router.navigate({ to: "/account", search: { placed: order.id } as any });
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
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name" v={form.fullName} on={(v) => setForm({ ...form, fullName: v })} />
              <Field label="Address line 1" v={form.line1} on={(v) => setForm({ ...form, line1: v })} className="sm:col-span-2" />
              <Field label="Address line 2 (optional)" v={form.line2} on={(v) => setForm({ ...form, line2: v })} required={false} className="sm:col-span-2" />
              <Field label="City" v={form.city} on={(v) => setForm({ ...form, city: v })} />
              <Field label="State / County" v={form.state} on={(v) => setForm({ ...form, state: v })} />
              <Field label="Postal code" v={form.postalCode} on={(v) => setForm({ ...form, postalCode: v })} />
              <Field label="Country" v={form.country} on={(v) => setForm({ ...form, country: v })} />
            </div>
          </section>
          <section>
            <h2 className="mb-4 font-serif text-2xl">Payment</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((pm) => (
                <label
                  key={pm.value}
                  className={`flex cursor-pointer items-center gap-3 border p-4 text-sm transition-colors ${
                    paymentMethod === pm.value ? "border-gold bg-gold/5" : "border-ink/20 bg-card"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={pm.value}
                    checked={paymentMethod === pm.value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="accent-gold"
                  />
                  <div>
                    <p className="font-medium text-ink">{pm.label}</p>
                    <p className="text-xs text-muted-foreground">{pm.description}</p>
                  </div>
                </label>
              ))}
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
}: {
  label: string;
  v: string;
  on: (v: string) => void;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <input
        value={v}
        onChange={(e) => on(e.target.value)}
        required={required}
        className="w-full border border-ink/30 bg-ivory px-3 py-2 outline-none focus:border-gold"
      />
    </label>
  );
}
