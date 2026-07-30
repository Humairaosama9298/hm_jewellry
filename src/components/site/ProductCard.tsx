import { Link, useRouter } from "@tanstack/react-router";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart-store";
import { toast } from "sonner";

type Props = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  material?: string;
};

export function ProductCard({ id, slug, name, price, image, material }: Props) {
  const add = useCart((s) => s.add);
  const items = useCart((s) => s.items);
  const router = useRouter();

  function handleAddToCart() {
    add({ productId: id, slug, name, price, image });
    toast.success("Added to cart");
  }

  function handleBuyNow() {
    const existing = items.find((i) => i.productId === id);
    if (!existing) {
      add({ productId: id, slug, name, price, image });
    }
    router.navigate({ to: "/checkout" });
  }

  return (
    <div className="flex flex-col">
      <Link
        to="/product/$slug"
        params={{ slug }}
        className="group block"
      >
        <div className="aspect-square overflow-hidden border border-ink/15 bg-card">
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-serif text-lg leading-tight">{name}</h3>
            {material ? (
              <p className="mt-0.5 text-xs uppercase tracking-wider text-muted-foreground">
                {material}
              </p>
            ) : null}
          </div>
          <span className="whitespace-nowrap text-sm text-ink">{formatPrice(price)}</span>
        </div>
      </Link>
      <div className="mt-auto flex gap-2 pt-3">
        <button
          type="button"
          onClick={handleAddToCart}
          className="flex-1 border border-ink/30 px-2 py-1.5 text-xs uppercase tracking-wider transition-colors hover:border-ink/60"
        >
          Add to Cart
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          className="flex-1 border border-ink bg-ink px-2 py-1.5 text-xs uppercase tracking-wider text-ivory transition-colors hover:bg-transparent hover:text-ink"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}
