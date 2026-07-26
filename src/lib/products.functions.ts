import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type ProductDTO = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  material: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  images: string[];
  stockQuantity: number;
  isFeatured: boolean;
};

function toDTO(p: any): ProductDTO {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    price: Number(p.price),
    material: p.material,
    categoryId: p.categoryId,
    categoryName: p.category?.name ?? "",
    categorySlug: p.category?.slug ?? "",
    images: p.images ?? [],
    stockQuantity: p.stockQuantity,
    isFeatured: p.isFeatured,
  };
}

const listSchema = z.object({
  category: z.string().optional(),
  material: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  sort: z.enum(["newest", "price-asc", "price-desc"]).optional(),
  featuredOnly: z.boolean().optional(),
  limit: z.number().min(1).max(100).optional(),
  search: z.string().optional(),
});

export const listProducts = createServerFn({ method: "GET" })
  .validator((d: unknown) => listSchema.parse(d ?? {}))
  .handler(async ({ data }) => {
    const { prisma } = await import("@/server/db.server");
    const where: any = {};
    if (data.category) where.category = { slug: data.category };
    if (data.material) where.material = data.material;
    if (data.minPrice !== undefined || data.maxPrice !== undefined) {
      where.price = {};
      if (data.minPrice !== undefined) where.price.gte = data.minPrice;
      if (data.maxPrice !== undefined) where.price.lte = data.maxPrice;
    }
    if (data.featuredOnly) where.isFeatured = true;
    if (data.search) {
      where.OR = [
        { name: { contains: data.search, mode: "insensitive" } },
        { slug: { contains: data.search, mode: "insensitive" } },
        { material: { contains: data.search, mode: "insensitive" } },
      ];
    }

    const orderBy =
      data.sort === "price-asc"
        ? { price: "asc" as const }
        : data.sort === "price-desc"
          ? { price: "desc" as const }
          : { createdAt: "desc" as const };

    const rows = await prisma.product.findMany({
      where,
      orderBy,
      include: { category: true },
      take: data.limit ?? 60,
    });
    return rows.map(toDTO);
  });

export const getProduct = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const { prisma } = await import("@/server/db.server");
    const p = await prisma.product.findUnique({
      where: { slug: data.slug },
      include: { category: true },
    });
    if (!p) return null;
    return toDTO(p);
  });

export const listMaterials = createServerFn({ method: "GET" }).handler(async () => {
  const { prisma } = await import("@/server/db.server");
  const result = await prisma.product.findMany({
    select: { material: true },
    distinct: ["material"],
    orderBy: { material: "asc" },
  });
  return result.map((r: any) => r.material);
});

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { prisma } = await import("@/server/db.server");
  const cats = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return cats.map((c: any) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    productCount: c._count.products,
  }));
});

const upsertSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().max(4000),
  price: z.number().positive().max(1000000),
  material: z.string().trim().min(1).max(60),
  categoryId: z.string(),
  images: z.array(z.string().min(1).max(1000)).max(10),
  stockQuantity: z.number().int().min(0),
  isFeatured: z.boolean(),
});

async function requireAdmin() {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

export const adminUpsertProduct = createServerFn({ method: "POST" })
  .validator((d) => upsertSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    const { id, ...rest } = data;
    const saved = id
      ? await prisma.product.update({ where: { id }, data: rest })
      : await prisma.product.create({ data: rest });
    return { id: saved.id, slug: saved.slug };
  });

export const adminDeleteProduct = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    await prisma.product.delete({ where: { id: data.id } });
    return { ok: true };
  });

export const adminUpsertCategory = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        id: z.string().min(1).optional(),
        name: z.string().trim().min(1).max(100),
        slug: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .regex(/^[a-z0-9-]+$/),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    const { id, ...rest } = data;
    const saved = id
      ? await prisma.category.update({ where: { id }, data: rest })
      : await prisma.category.create({ data: rest });
    return { id: saved.id, slug: saved.slug, name: saved.name };
  });

export const adminDeleteCategory = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    const productCount = await prisma.product.count({ where: { categoryId: data.id } });
    if (productCount > 0)
      throw new Error(`Cannot delete category: ${productCount} product(s) still assigned to it.`);
    await prisma.category.delete({ where: { id: data.id } });
    return { ok: true };
  });
