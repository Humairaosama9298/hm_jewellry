import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listProducts, listCategories, listMaterials } from "@/lib/products.functions";
import { ProductCard } from "@/components/site/ProductCard";
import { z } from "zod";
import { useEffect, useRef, useState } from "react";
import { Search, X, Filter } from "lucide-react";
import { SITE_URL as SITE } from "@/lib/config";

const shopSearchSchema = z.object({
  search: z.string().optional(),
  material: z.string().optional(),
  minPrice: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0).optional(),
  ),
  maxPrice: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().min(0).optional(),
  ),
  sort: z.enum(["newest", "price-asc", "price-desc"]).optional(),
});

const allProducts = (opts: {
  search?: string;
  material?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc";
}) =>
  queryOptions({
    queryKey: ["products", "all", opts],
    queryFn: () => listProducts({ data: { limit: 100, ...opts } }),
  });

const catsQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: () => listCategories(),
});

const materialsQuery = queryOptions({
  queryKey: ["materials"],
  queryFn: () => listMaterials(),
});

export const Route = createFileRoute("/shop/")({
  validateSearch: (s) => shopSearchSchema.parse(s),
  head: (ctx: any) => {
    const s = shopSearchSchema.parse(ctx.location?.search ?? {});
    const title = s.search
      ? `Search results for "${s.search}" — HM Jewellery`
      : "Shop All Jewellery — HM Jewellery";
    const description = s.search
      ? `Search results for "${s.search}" at HM Jewellery. Browse our collection of fine rings, necklaces, earrings and more.`
      : "Browse the complete HM Jewellery collection. Beautifully Designed rings, necklaces, earrings, bracelets and watches. Timeless pieces for every occasion.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: `${SITE}/shop/` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE}/shop/` },
            ],
          }),
        },
      ],
    };
  },
  loader: ({ context, location }: any) => {
    const s = shopSearchSchema.parse(location?.search ?? {});
    context.queryClient.ensureQueryData(allProducts(s));
    context.queryClient.ensureQueryData(catsQuery);
    context.queryClient.ensureQueryData(materialsQuery);
  },
  component: ShopIndex,
});

function ShopIndex() {
  const routeSearch = Route.useSearch();
  const navigate = useNavigate();
  const { data: products } = useSuspenseQuery(allProducts(routeSearch));
  const { data: cats } = useSuspenseQuery(catsQuery);
  const { data: materials } = useSuspenseQuery(materialsQuery);

  return (
    <ShopView
      products={products}
      cats={cats}
      materials={materials}
      categoryName="All pieces"
      search={routeSearch.search}
      material={routeSearch.material}
      minPrice={routeSearch.minPrice}
      maxPrice={routeSearch.maxPrice}
      sort={routeSearch.sort}
      onSearchChange={(s) =>
        navigate({ to: ".", search: { ...routeSearch, search: s || undefined }, replace: true })
      }
      onFilterChange={(patch) =>
        navigate({ to: ".", search: { ...routeSearch, ...patch }, replace: true })
      }
    />
  );
}

export function ShopView({
  products,
  cats,
  materials,
  categoryName,
  search,
  onSearchChange,
  material,
  minPrice,
  maxPrice,
  sort,
  onFilterChange,
}: {
  products: Awaited<ReturnType<typeof listProducts>>;
  cats: Awaited<ReturnType<typeof listCategories>>;
  materials: string[];
  categoryName: string;
  search?: string;
  onSearchChange?: (search: string) => void;
  material?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc";
  onFilterChange?: (patch: {
    material?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: "newest" | "price-asc" | "price-desc";
  }) => void;
}) {
  const [inputValue, setInputValue] = useState(search ?? "");
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onSearchRef = useRef(onSearchChange);
  onSearchRef.current = onSearchChange;

  useEffect(() => {
    setInputValue(search ?? "");
  }, [search]);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      onSearchRef.current?.(inputValue);
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [inputValue]);

  const [showFilters, setShowFilters] = useState(false);
  const [minPriceInput, setMinPriceInput] = useState(
    minPrice !== undefined ? String(minPrice) : "",
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    maxPrice !== undefined ? String(maxPrice) : "",
  );
  const priceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onFilterRef = useRef(onFilterChange);
  onFilterRef.current = onFilterChange;
  const materialRef = useRef(material);
  materialRef.current = material;
  const sortRef = useRef(sort);
  sortRef.current = sort;

  useEffect(() => {
    setMinPriceInput(minPrice !== undefined ? String(minPrice) : "");
  }, [minPrice]);

  useEffect(() => {
    setMaxPriceInput(maxPrice !== undefined ? String(maxPrice) : "");
  }, [maxPrice]);

  useEffect(() => {
    if (priceTimer.current) clearTimeout(priceTimer.current);
    priceTimer.current = setTimeout(() => {
      const newMin =
        minPriceInput === ""
          ? undefined
          : isNaN(Number(minPriceInput))
            ? undefined
            : Number(minPriceInput);
      const newMax =
        maxPriceInput === ""
          ? undefined
          : isNaN(Number(maxPriceInput))
            ? undefined
            : Number(maxPriceInput);
      if (newMin !== materialRef.current || newMax !== sortRef.current) {
        onFilterRef.current?.({
          material: materialRef.current,
          minPrice: newMin,
          maxPrice: newMax,
          sort: sortRef.current,
        });
      }
    }, 400);
    return () => {
      if (priceTimer.current) clearTimeout(priceTimer.current);
    };
  }, [minPriceInput, maxPriceInput]);

  const hasFilters = !!(material || minPrice !== undefined || maxPrice !== undefined || sort);
  const activeFilterCount = [
    material ? 1 : 0,
    minPrice !== undefined || maxPrice !== undefined ? 1 : 0,
    sort ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
      <div className="mb-8 border-b border-ink/15 pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Collection</p>
            <h1 className="mt-2 font-serif text-4xl md:text-5xl">{categoryName}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {products.length} piece{products.length === 1 ? "" : "s"}
              {search ? (
                <>
                  {" "}
                  for <span className="font-medium text-ink">&ldquo;{search}&rdquo;</span>
                </>
              ) : null}
              {hasFilters ? (
                <>
                  {" "}
                  <span className="text-muted-foreground/60">(filtered)</span>
                </>
              ) : null}
            </p>
          </div>
          <div className="flex w-full items-center gap-3 sm:w-auto">
            {onSearchChange ? (
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search products…"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full border border-ink/30 bg-card py-2 pl-9 pr-8 text-sm outline-none focus:border-gold"
                />
                {inputValue ? (
                  <button
                    onClick={() => {
                      setInputValue("");
                      onSearchRef.current?.("");
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            ) : null}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-ink/70 hover:text-ink md:hidden"
              aria-label="Toggle filters"
            >
              <Filter className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 ? (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-medium text-ink">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className={`${showFilters ? "block" : "hidden"} md:block`}>
          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider">Categories</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/shop" className="hover:text-gold">
                    All
                  </Link>
                </li>
                {cats.map((c) => (
                  <li key={c.id}>
                    <Link to="/shop/$category" params={{ category: c.slug }} className="hover:text-gold">
                      {c.name} <span className="text-muted-foreground">({c.productCount})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider">Sort By</h3>
              <select
                value={sort ?? "newest"}
                onChange={(e) => {
                  const val = e.target.value;
                  onFilterChange?.({
                    material,
                    minPrice,
                    maxPrice,
                    sort: val === "newest" ? undefined : (val as "price-asc" | "price-desc"),
                  });
                }}
                className="w-full border border-ink/30 bg-card py-2.5 px-3 text-sm outline-none focus:border-gold"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider">Material</h3>
              {materials.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {materials.map((m) => (
                    <button
                      key={m}
                      onClick={() =>
                        onFilterChange?.({
                          material: material === m ? undefined : m,
                          minPrice,
                          maxPrice,
                          sort,
                        })
                      }
                      className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
                        material === m
                          ? "border-gold bg-gold/10 text-gold"
                          : "border-ink/20 text-muted-foreground hover:border-ink/40"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No materials available</p>
              )}
            </div>

            <div>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider">Price Range</h3>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full border border-ink/30 bg-card py-2 px-3 text-sm outline-none focus:border-gold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="shrink-0 text-muted-foreground">—</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full border border-ink/30 bg-card py-2 px-3 text-sm outline-none focus:border-gold [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>

            {hasFilters ? (
              <button
                onClick={() =>
                  onFilterChange?.({
                    material: undefined,
                    minPrice: undefined,
                    maxPrice: undefined,
                    sort: undefined,
                  })
                }
                className="text-xs uppercase tracking-wider text-muted-foreground hover:text-ink underline underline-offset-4"
              >
                Clear Filters
              </button>
            ) : null}
          </div>
        </aside>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              slug={p.slug}
              name={p.name}
              price={p.price}
              image={p.images[0] ?? ""}
              material={p.material}
            />
          ))}
          {products.length === 0 ? (
            <div className="col-span-full py-16 text-center">
              <p className="text-muted-foreground">
                {search ? (
                  <>No pieces found for &ldquo;{search}&rdquo;.</>
                ) : hasFilters ? (
                  "No pieces match the selected filters."
                ) : (
                  "No pieces found."
                )}
              </p>
              {(search || hasFilters) && onSearchChange ? (
                <button
                  onClick={() => {
                    setInputValue("");
                    onFilterChange?.({
                      material: undefined,
                      minPrice: undefined,
                      maxPrice: undefined,
                      sort: undefined,
                    });
                    onSearchRef.current?.("");
                  }}
                  className="mt-3 border border-ink/30 px-4 py-2 text-sm uppercase tracking-wider hover:bg-ink hover:text-ivory"
                >
                  Clear All Filters
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
