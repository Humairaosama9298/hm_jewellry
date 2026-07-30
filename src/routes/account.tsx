import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { X, MapPin, Plus } from "lucide-react";
import { getMe } from "@/lib/auth.functions";
import { listMyOrders } from "@/lib/orders.functions";
import { listWishlist, removeFromWishlist } from "@/lib/wishlist.functions";
import { listAddresses, upsertAddress, deleteAddress } from "@/lib/addresses.functions";
import { formatPrice } from "@/lib/format";
import { SITE_URL as SITE } from "@/lib/config";
import { Skeleton } from "@/components/ui/skeleton";

const accountSearch = z.object({
  placed: z.string().optional(),
});

export const Route = createFileRoute("/account")({
  validateSearch: (s) => accountSearch.parse(s),
  head: () => ({
    meta: [
      { title: "Your account — HM Jewellery" },
      { name: "description", content: "Manage your HM Jewellery account — view orders, wishlist, and personal details." },
      { property: "og:title", content: "Your account — HM Jewellery" },
      { property: "og:description", content: "Manage your HM Jewellery account." },
      { property: "og:url", content: `${SITE}/account` },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Your account — HM Jewellery" },
      { name: "twitter:description", content: "Manage your HM Jewellery account." },
    ],
    links: [{ rel: "canonical", href: `${SITE}/account` }],
  }),
  component: AccountPage,
});

function AccountPage() {
  const qc = useQueryClient();
  const getMeFn = useServerFn(getMe);
  const listOrdersFn = useServerFn(listMyOrders);
  const listWlFn = useServerFn(listWishlist);
  const removeWlFn = useServerFn(removeFromWishlist);
  const { data: user, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => getMeFn() });
  const { data: orders } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => listOrdersFn(),
    enabled: !!user,
  });
  const { data: wishlist } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => listWlFn(),
    enabled: !!user,
  });
  const { placed } = useSearch({ from: Route.id });

  const listAddrFn = useServerFn(listAddresses);
  const upsertAddrFn = useServerFn(upsertAddress);
  const deleteAddrFn = useServerFn(deleteAddress);
  const { data: addresses } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => listAddrFn(),
    enabled: !!user,
  });
  const [editingAddress, setEditingAddress] = useState<{
    id?: string;
    line1: string;
    line2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null>(null);

  async function saveAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!editingAddress) return;
    try {
      await upsertAddrFn({ data: editingAddress });
      toast.success("Address saved");
      setEditingAddress(null);
      qc.invalidateQueries({ queryKey: ["addresses"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not save address");
    }
  }

  async function removeAddress(id: string) {
    if (!confirm("Delete this address?")) return;
    try {
      await deleteAddrFn({ data: { id } });
      qc.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address deleted");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not delete address");
    }
  }

  async function removeFromWl(productId: string) {
    try {
      await removeWlFn({ data: { productId } });
      qc.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from saved");
    } catch {
      toast.error("Could not remove");
    }
  }

  if (isLoading) return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-6">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-2 h-8 w-64" />
      <Skeleton className="mt-1 h-4 w-48" />
      <div className="mt-12">
        <Skeleton className="mb-4 h-6 w-32" />
        <div className="border border-dashed border-ink/30 bg-card p-8">
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
      <div className="mt-16">
        <Skeleton className="mb-4 h-6 w-32" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {[1,2,3,4].map((i) => (
            <div key={i} className="border border-ink/15 bg-card">
              <Skeleton className="aspect-square w-full" />
              <div className="space-y-2 p-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-16">
        <Skeleton className="mb-4 h-6 w-40" />
        <div className="border border-dashed border-ink/30 bg-card p-8">
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    </div>
  );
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
      {placed ? (
        <div className="mb-8 border border-gold/40 bg-gold/5 p-6">
          <p className="font-serif text-xl text-gold">Order placed</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your order <span className="font-mono font-medium text-ink">#{placed.slice(0, 8).toUpperCase()}</span> has been
            recorded. We'll send a confirmation once it ships.
          </p>
        </div>
      ) : null}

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
                <div className="mt-2 flex gap-3 text-xs uppercase tracking-wider">
                  <span className="text-muted-foreground">Payment:</span>
                  <span>{o.paymentMethod}</span>
                  <span className="text-muted-foreground">Status:</span>
                  <span className={o.paymentStatus === "PAID" ? "text-gold" : "text-muted-foreground"}>{o.paymentStatus}</span>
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

      <section className="mt-16">
        <h2 className="mb-4 font-serif text-2xl">Saved pieces</h2>
        {!wishlist || wishlist.length === 0 ? (
          <p className="border border-dashed border-ink/30 bg-card p-8 text-center text-sm text-muted-foreground">
            You haven't saved any pieces yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {wishlist.map((w) => (
              <div key={w.id} className="group relative border border-ink/15 bg-card">
                <Link to="/product/$slug" params={{ slug: w.slug }} className="block">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={w.image}
                      alt={w.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="truncate font-serif text-sm">{w.name}</h3>
                    <p className="mt-0.5 text-xs uppercase tracking-wider text-muted-foreground">{w.material}</p>
                    <p className="mt-1 text-sm">{formatPrice(w.price)}</p>
                  </div>
                </Link>
                <button
                  onClick={() => removeFromWl(w.productId)}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ivory/80 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                  aria-label={`Remove ${w.name} from saved`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-16">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl">Shipping addresses</h2>
          <button
            onClick={() =>
              setEditingAddress({
                line1: "",
                line2: "",
                city: "",
                state: "",
                postalCode: "",
                country: "Pakistan",
              })
            }
            className="flex items-center gap-1 border border-ink px-3 py-1.5 text-xs uppercase tracking-wider hover:bg-ink hover:text-ivory"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>
        {!addresses || addresses.length === 0 ? (
          <p className="border border-dashed border-ink/30 bg-card p-8 text-center text-sm text-muted-foreground">
            No addresses saved yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((a) => (
              <div key={a.id} className="border border-ink/15 bg-card p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <div className="flex-1 text-sm">
                    <p>{a.line1}</p>
                    {a.line2 ? <p>{a.line2}</p> : null}
                    <p>
                      {a.city}, {a.state} {a.postalCode}
                    </p>
                    <p>{a.country}</p>
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-3 text-xs">
                  <button
                    onClick={() => setEditingAddress(a)}
                    className="text-gold hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => removeAddress(a.id)}
                    className="text-destructive hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {editingAddress ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => setEditingAddress(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveAddress}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-ink bg-ivory p-6"
          >
            <h2 className="font-serif text-2xl">
              {editingAddress.id ? "Edit address" : "New address"}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
                  Address line 1
                </span>
                <input
                  required
                  value={editingAddress.line1}
                  onChange={(e) => setEditingAddress({ ...editingAddress, line1: e.target.value })}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
                  Address line 2 (optional)
                </span>
                <input
                  value={editingAddress.line2}
                  onChange={(e) => setEditingAddress({ ...editingAddress, line2: e.target.value })}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
                  City
                </span>
                <input
                  required
                  value={editingAddress.city}
                  onChange={(e) => setEditingAddress({ ...editingAddress, city: e.target.value })}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
                  State / County
                </span>
                <input
                  required
                  value={editingAddress.state}
                  onChange={(e) => setEditingAddress({ ...editingAddress, state: e.target.value })}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
                  Postal code
                </span>
                <input
                  required
                  value={editingAddress.postalCode}
                  onChange={(e) => setEditingAddress({ ...editingAddress, postalCode: e.target.value })}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
                  Country
                </span>
                <input
                  required
                  value={editingAddress.country}
                  onChange={(e) => setEditingAddress({ ...editingAddress, country: e.target.value })}
                  className="w-full border border-ink/30 bg-ivory px-3 py-2"
                />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingAddress(null)}
                className="border border-ink/30 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button className="border border-ink bg-ink px-4 py-2 text-sm uppercase tracking-wider text-ivory">
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
