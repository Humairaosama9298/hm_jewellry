import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listProducts, listCategories } from "@/lib/products.functions";
import { ProductCard } from "@/components/site/ProductCard";

const featuredQuery = queryOptions({
  queryKey: ["products", "featured"],
  queryFn: () => listProducts({ data: { featuredOnly: true, limit: 8 } }),
});
const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: () => listCategories(),
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(featuredQuery);
    context.queryClient.ensureQueryData(categoriesQuery);
  },
  component: HomePage,
});

function HomePage() {
  const { data: featured } = useSuspenseQuery(featuredQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink/15">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 md:grid-cols-2 md:gap-12 md:px-6 md:py-24">
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-xs uppercase tracking-[0.3em] text-gold">
              The Autumn Edit
            </p>
            <h1 className="font-serif text-5xl leading-[1.05] md:text-7xl">
              Objects of<br />
              <span className="italic">quiet luxury.</span>
            </h1>
            <p className="mt-6 max-w-md text-muted-foreground">
              Fine jewellery composed for a life well lived. Ethically sourced stones,
              hand-finished settings, and pieces designed to be worn every day —
              or to mark a moment.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center border border-ink bg-ink px-6 py-3 text-sm uppercase tracking-wider text-ivory hover:bg-transparent hover:text-ink"
              >
                Shop the collection
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center border border-ink px-6 py-3 text-sm uppercase tracking-wider hover:bg-ink hover:text-ivory"
              >
                Our story
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden border border-ink/20 bg-secondary">
              <img
                src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=1200"
                alt="Featured HM Jewellery piece"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 hidden border border-ink bg-ivory px-6 py-4 md:block">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Since 1978</p>
              <p className="font-serif text-lg">Handcrafted in London</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-3xl md:text-4xl">Shop by category</h2>
          <Link to="/shop" className="text-sm uppercase tracking-wider text-gold hover:underline">
            View all &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/shop/$category"
              params={{ category: c.slug }}
              className="group border border-ink/20 p-6 text-center transition-colors hover:border-gold hover:bg-card"
            >
              <p className="font-serif text-xl">{c.name}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                {c.productCount} pieces
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-3xl md:text-4xl">Featured pieces</h2>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard
              key={p.id}
              slug={p.slug}
              name={p.name}
              price={p.price}
              image={p.images[0] ?? ""}
              material={p.material}
            />
          ))}
        </div>
      </section>

      {/* Trust band */}
      <section className="border-t border-ink/15 bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-center md:grid-cols-3 md:px-6">
          <div>
            <p className="font-serif text-xl">Ethically sourced</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Recycled metals & traceable stones.
            </p>
          </div>
          <div>
            <p className="font-serif text-xl">Lifetime service</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Complimentary cleaning & resizing.
            </p>
          </div>
          <div>
            <p className="font-serif text-xl">Complimentary shipping</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Signed for, insured, worldwide.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
