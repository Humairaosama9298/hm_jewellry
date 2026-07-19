import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listProducts, listCategories } from "@/lib/products.functions";
import { ShopView } from "./shop.index";

export const Route = createFileRoute("/shop/$category")({
  loader: ({ context, params }) => {
    context.queryClient.ensureQueryData(
      queryOptions({
        queryKey: ["products", "cat", params.category],
        queryFn: () => listProducts({ data: { category: params.category, limit: 100 } }),
      }),
    );
    context.queryClient.ensureQueryData(
      queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() }),
    );
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { data: products } = useSuspenseQuery(
    queryOptions({
      queryKey: ["products", "cat", category],
      queryFn: () => listProducts({ data: { category, limit: 100 } }),
    }),
  );
  const { data: cats } = useSuspenseQuery(
    queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() }),
  );
  const cat = cats.find((c) => c.slug === category);
  if (!cat) throw notFound();
  return <ShopView products={products} cats={cats} categoryName={cat.name} />;
}
