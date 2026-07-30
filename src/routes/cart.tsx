import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { Minus, Plus, X } from "lucide-react";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your bag — HM Jewellery" },
      {
        name: "description",
        content: "Review your jewellery selections at HM Jewellery. Complimentary shipping and secure checkout.",
      },
      { property: "og:title", content: "Your bag — HM Jewellery" },
      {
        property: "og:description",
        content: "Review your jewellery selections at HM Jewellery.",
      },
      { property: "og:url", content: `${SITE}/cart` },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Your bag — HM Jewellery" },
      {
        name: "twitter:description",
        content: "Review your jewellery selections at HM Jewellery.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE}/cart` }],
  }),
  component: CartPage,
});

function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-muted-foreground">Discover pieces made to be treasured.</p>
        <Link
          to="/shop"
          className="mt-8 inline-block border border-ink bg-ink px-8 py-3 text-sm uppercase tracking-wider text-ivory hover:bg-transparent hover:text-ink"
        >
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <h1 className="mb-8 font-serif text-4xl">Your bag</h1>
      <div className="grid gap-12 md:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-ink/15 border-y border-ink/15">
          {items.map((i) => (
            <li key={i.productId} className="flex gap-4 py-6">
              <Link
                to="/product/$slug"
                params={{ slug: i.slug }}
                className="block h-24 w-24 flex-shrink-0 overflow-hidden border border-ink/15"
              >
                <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <Link
                    to="/product/$slug"
                    params={{ slug: i.slug }}
                    className="font-serif text-lg hover:text-gold"
                  >
                    {i.name}
                  </Link>
                  <p className="text-sm">{formatPrice(i.price * i.quantity)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center border border-ink/20">
                    <button
                      className="p-2"
                      onClick={() => setQty(i.productId, i.quantity - 1)}
                      aria-label="Decrease"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-[2ch] px-2 text-center text-sm">{i.quantity}</span>
                    <button
                      className="p-2"
                      onClick={() => setQty(i.productId, i.quantity + 1)}
                      aria-label="Increase"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => remove(i.productId)}
                    className="flex items-center gap-1 text-xs uppercase tracking-wider text-muted-foreground hover:text-ink"
                  >
                    <X className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-ink/20 bg-card p-6">
          <h2 className="font-serif text-xl">Summary</h2>
          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <dt>Shipping</dt>
              <dd>Complimentary</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-ink/15 pt-4 font-medium">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <Link
            to="/checkout"
            className="mt-6 block border border-ink bg-ink py-3 text-center text-sm uppercase tracking-widest text-ivory hover:bg-transparent hover:text-ink"
          >
            Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
