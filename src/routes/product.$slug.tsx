import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { getProduct } from "@/lib/products.functions";
import { getMe } from "@/lib/auth.functions";
import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { addToWishlist, removeFromWishlist, listWishlist } from "@/lib/wishlist.functions";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const opts = queryOptions({
      queryKey: ["product", params.slug],
      queryFn: () => getProduct({ data: { slug: params.slug } }),
    });
    const data = await context.queryClient.ensureQueryData(opts);
    if (!data) throw notFound();
  },
  component: ProductPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl">Piece not found</h1>
      <Link to="/shop" className="mt-6 inline-block underline">
        Browse the collection
      </Link>
    </div>
  ),
});

function ProductPage() {
  const qc = useQueryClient();
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(
    queryOptions({
      queryKey: ["product", slug],
      queryFn: () => getProduct({ data: { slug } }),
    }),
  );
  const [activeImg, setActiveImg] = useState(0);
  const add = useCart((s) => s.add);
  const getMeFn = useServerFn(getMe);
  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => getMeFn(), staleTime: 60_000 });
  const addWlFn = useServerFn(addToWishlist);
  const removeWlFn = useServerFn(removeFromWishlist);
  const listWlFn = useServerFn(listWishlist);
  const { data: wishlist } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => listWlFn(),
    enabled: !!user,
  });
  const isWishlisted = wishlist?.some((w) => w.productId === product?.id) ?? false;

  async function toggleWishlist() {
    if (!user) {
      toast.error("Sign in to save pieces to your wishlist.");
      return;
    }
    try {
      if (isWishlisted) {
        await removeWlFn({ data: { productId: product!.id } });
        toast.success("Removed from saved");
      } else {
        await addWlFn({ data: { productId: product!.id } });
        toast.success("Saved to wishlist");
      }
      qc.invalidateQueries({ queryKey: ["wishlist"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not update wishlist");
    }
  }

  if (!product) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
      <nav className="mb-6 text-xs uppercase tracking-wider text-muted-foreground">
        <Link to="/shop" className="hover:text-gold">Shop</Link>
        {" / "}
        <Link
          to="/shop/$category"
          params={{ category: product.categorySlug }}
          className="hover:text-gold"
        >
          {product.categoryName}
        </Link>
      </nav>

      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden border border-ink/20">
            <img
              src={product.images[activeImg]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square overflow-hidden border ${
                    i === activeImg ? "border-gold" : "border-ink/20"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">{product.material}</p>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-4 text-2xl">{formatPrice(product.price)}</p>

          <p className="mt-8 leading-relaxed text-muted-foreground">{product.description}</p>

          <div className="mt-10 space-y-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              {product.stockQuantity > 0
                ? `${product.stockQuantity} in stock`
                : "Currently unavailable"}
            </p>
            <button
              onClick={() => {
                add(
                  {
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    price: product.price,
                    image: product.images[0] ?? "",
                  },
                  1,
                );
                toast.success("Added to bag");
              }}
              disabled={product.stockQuantity === 0}
              className="w-full border border-ink bg-ink py-4 text-sm uppercase tracking-widest text-ivory transition-colors hover:bg-transparent hover:text-ink disabled:opacity-40"
            >
              Add to bag
            </button>
            <button
              onClick={toggleWishlist}
              className={`flex w-full items-center justify-center gap-2 border py-3 text-sm uppercase tracking-wider transition-colors ${
                isWishlisted
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-ink/30 text-muted-foreground hover:border-gold hover:text-gold"
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? "fill-gold" : ""}`} />
              {isWishlisted ? "Saved" : "Save to wishlist"}
            </button>
          </div>

          <div className="mt-12 space-y-3 border-t border-ink/15 pt-6 text-sm text-muted-foreground">
            <p>Complimentary insured shipping worldwide.</p>
            <p>Presented in HM Jewellery signature packaging.</p>
            <p>Lifetime cleaning and complimentary first resize.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
