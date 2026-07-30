import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listProducts, listCategories, listMaterials } from "@/lib/products.functions";
import { ShopView } from "./shop.index";
import { z } from "zod";
import { SITE_URL as SITE } from "@/lib/config";

const catSearchSchema = z.object({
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

const productsQuery = (
  category: string,
  opts: {
    search?: string;
    material?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: "newest" | "price-asc" | "price-desc";
  },
) =>
  queryOptions({
    queryKey: ["products", "cat", category, opts],
    queryFn: () => listProducts({ data: { category, limit: 100, ...opts } }),
  });

export const Route = createFileRoute("/shop/$category")({
  validateSearch: (s) => catSearchSchema.parse(s),
  head: ({ params }) => {
    const name = params.category.charAt(0).toUpperCase() + params.category.slice(1);
    const title = `${name} — Shop HM Jewellery`;
    const description = `Browse our collection of ${params.category} at HM Jewellery. Carefully Crafted Fashion Jewellery for every occasion.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: `${SITE}/shop/${params.category}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE}/shop/` },
              {
                "@type": "ListItem",
                position: 3,
                name: name,
                item: `${SITE}/shop/${params.category}`,
              },
            ],
          }),
        },
      ],
    };
  },
  loader: ({ context, params, search }: any) => {
    context.queryClient.ensureQueryData(productsQuery(params.category, search));
    context.queryClient.ensureQueryData(
      queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() }),
    );
    context.queryClient.ensureQueryData(
      queryOptions({ queryKey: ["materials"], queryFn: () => listMaterials() }),
    );
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const routeSearch = Route.useSearch();
  const navigate = useNavigate();
  const { data: products } = useSuspenseQuery(productsQuery(category, routeSearch));
  const { data: cats } = useSuspenseQuery(
    queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() }),
  );
  const { data: materials } = useSuspenseQuery(
    queryOptions({ queryKey: ["materials"], queryFn: () => listMaterials() }),
  );
  const cat = cats.find((c) => c.slug === category);
  if (!cat) throw notFound();
  return (
    <ShopView
      products={products}
      cats={cats}
      materials={materials}
      categoryName={cat.name}
      search={routeSearch.search}
      material={routeSearch.material}
      minPrice={routeSearch.minPrice}
      maxPrice={routeSearch.maxPrice}
      sort={routeSearch.sort}
      onSearchChange={(s) =>
        navigate({
          to: "/shop/$category",
          params: { category },
          search: { ...routeSearch, search: s || undefined },
          replace: true,
        })
      }
      onFilterChange={(patch) =>
        navigate({
          to: "/shop/$category",
          params: { category },
          search: { ...routeSearch, ...patch },
          replace: true,
        })
      }
    />
  );
}
