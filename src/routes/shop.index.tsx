import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listProducts, listCategories } from "@/lib/products.functions";
import { ProductCard } from "@/components/site/ProductCard";

const allProducts = queryOptions({
  queryKey: ["products", "all"],
  queryFn: () => listProducts({ data: { limit: 100 } }),
});
const catsQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: () => listCategories(),
});

export const Route = createFileRoute("/shop/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(allProducts);
    context.queryClient.ensureQueryData(catsQuery);
  },
  component: ShopIndex,
});

function ShopIndex() {
  const { data: products } = useSuspenseQuery(allProducts);
  const { data: cats } = useSuspenseQuery(catsQuery);
  return <ShopView products={products} cats={cats} categoryName="All pieces" />;
}

export function ShopView({
  products,
  cats,
  categoryName,
}: {
  products: Awaited<ReturnType<typeof listProducts>>;
  cats: Awaited<ReturnType<typeof listCategories>>;
  categoryName: string;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
      <div className="mb-8 border-b border-ink/15 pb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Collection</p>
        <h1 className="mt-2 font-serif text-4xl md:text-5xl">{categoryName}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {products.length} piece{products.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider">Categories</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="/shop" className="hover:text-gold">All</a>
            </li>
            {cats.map((c) => (
              <li key={c.id}>
                <a href={`/shop/${c.slug}`} className="hover:text-gold">
                  {c.name}{" "}
                  <span className="text-muted-foreground">({c.productCount})</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              slug={p.slug}
              name={p.name}
              price={p.price}
              image={p.images[0] ?? ""}
              material={p.material}
            />
          ))}
          {products.length === 0 ? (
            <p className="col-span-full py-16 text-center text-muted-foreground">
              No pieces found.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
