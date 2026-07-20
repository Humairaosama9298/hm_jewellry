import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const addToWishlist = createServerFn({ method: "POST" })
  .validator((d) => z.object({ productId: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("@/server/session.server");
    const user = await getCurrentUser();
    if (!user) throw new Error("You must be signed in.");
    const { prisma } = await import("@/server/db.server");
    await prisma.wishlistItem.create({
      data: { userId: user.id, productId: data.productId },
    }).catch((e: any) => {
      if (e?.code === "P2002") return;
      throw e;
    });
    return { ok: true };
  });

export const removeFromWishlist = createServerFn({ method: "POST" })
  .validator((d) => z.object({ productId: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("@/server/session.server");
    const user = await getCurrentUser();
    if (!user) throw new Error("You must be signed in.");
    const { prisma } = await import("@/server/db.server");
    await prisma.wishlistItem.deleteMany({
      where: { userId: user.id, productId: data.productId },
    });
    return { ok: true };
  });

export const listWishlist = createServerFn({ method: "GET" }).handler(async () => {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user) return [];
  const { prisma } = await import("@/server/db.server");
  const items = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    include: { product: { include: { category: true } } },
    orderBy: { id: "desc" },
  });
  return items.map((i: any) => ({
    id: i.id,
    productId: i.productId,
    slug: i.product.slug,
    name: i.product.name,
    price: Number(i.product.price),
    image: i.product.images?.[0] ?? "",
    material: i.product.material,
    categorySlug: i.product.category?.slug ?? "",
  }));
});
