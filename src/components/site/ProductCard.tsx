import { Link } from "@tanstack/react-router";
import { formatPrice } from "@/lib/format";

type Props = {
  slug: string;
  name: string;
  price: number;
  image: string;
  material?: string;
};

export function ProductCard({ slug, name, price, image, material }: Props) {
  return (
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
  );
}
