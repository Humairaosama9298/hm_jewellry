import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-helpers";

const addressSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(100),
  phone: z.string().trim().min(1, "Phone number is required").max(30),
  line1: z.string().trim().min(1, "Address is required").max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().max(100).optional().default(""),
  postalCode: z.string().trim().max(20).optional().default(""),
  country: z.string().trim().max(100).optional().default("Pakistan"),
});

const PAYMENT_METHODS = ["COD", "JAZZCASH", "EASYPAISA", "BANK_TRANSFER"] as const;

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1),
  shippingAddress: addressSchema,
  paymentMethod: z.enum(PAYMENT_METHODS),
});

export const createOrder = createServerFn({ method: "POST" })
  .validator((d) => createOrderSchema.parse(d))
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("@/server/session.server");
    const user = await getCurrentUser().catch(() => null);
    const { prisma } = await import("@/server/db.server");

    return await prisma.$transaction(async (tx) => {
      const productIds = data.items.map((i) => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds } } });
      const byId = new Map(products.map((p: any) => [p.id, p]));

      for (const item of data.items) {
        const p = byId.get(item.productId);
        if (!p) throw new Error(`Product ${item.productId} no longer available.`);
        if (p.stockQuantity < item.quantity)
          throw new Error(
            `Insufficient stock for ${p.name}. Available: ${p.stockQuantity}, requested: ${item.quantity}.`,
          );
      }

      let total = 0;
      const itemsData = data.items.map((i) => {
        const p = byId.get(i.productId);
        const priceNum = Number(p.price);
        total += priceNum * i.quantity;
        return {
          productId: i.productId,
          quantity: i.quantity,
          priceAtPurchase: p.price,
        };
      });

      let order: { id: string; total: any; paymentMethod: string; paymentStatus: string };

      if (user?.id) {
        order = await tx.order.create({
          data: {
            userId: user.id,
            total,
            shippingAddress: data.shippingAddress,
            paymentMethod: "COD",
            items: { create: itemsData },
          },
        });
      } else {
        const orderId = `cm${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
        await tx.$executeRaw`
          INSERT INTO "Order" ("id", "userId", "status", "total", "shippingAddress", "paymentMethod", "paymentStatus", "createdAt")
          VALUES (${orderId}, NULL, 'PENDING'::"OrderStatus", ${total}, ${JSON.stringify(data.shippingAddress)}::jsonb, 'COD'::"PaymentMethod", 'PENDING'::"PaymentStatus", NOW())
        `;

        for (const item of itemsData) {
          const itemId = `cm${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
          await tx.$executeRaw`
            INSERT INTO "OrderItem" ("id", "orderId", "productId", "quantity", "priceAtPurchase")
            VALUES (${itemId}, ${orderId}, ${item.productId}, ${item.quantity}, ${item.priceAtPurchase})
          `;
        }

        order = {
          id: orderId,
          total,
          paymentMethod: "COD",
          paymentStatus: "PENDING",
        };
      }

      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { decrement: item.quantity } },
        });
      }

      return { id: order.id, total, paymentMethod: order.paymentMethod, paymentStatus: order.paymentStatus };
    });
  });

export const listMyOrders = createServerFn({ method: "GET" }).handler(async () => {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user) return [];
  const { prisma } = await import("@/server/db.server");
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: true } } },
  });
  return orders.map((o: any) => ({
    id: o.id,
    status: o.status,
    total: Number(o.total),
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((i: any) => ({
      productName: i.product?.name ?? "",
      productSlug: i.product?.slug ?? "",
      quantity: i.quantity,
      priceAtPurchase: Number(i.priceAtPurchase),
    })),
  }));
});

export const adminListOrders = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { prisma } = await import("@/server/db.server");
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true, items: true },
    take: 200,
  });
  return orders.map((o: any) => ({
    id: o.id,
    status: o.status,
    total: Number(o.total),
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    createdAt: o.createdAt.toISOString(),
    itemCount: o.items.length,
    customerName: o.user?.name ?? (o.shippingAddress as any)?.fullName ?? "Guest Customer",
    customerEmail: o.user?.email ?? (o.shippingAddress as any)?.phone ?? "Guest",
  }));
});

export const adminUpdateOrderStatus = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        id: z.string(),
        status: z.enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    await prisma.order.update({ where: { id: data.id }, data: { status: data.status } });
    return { ok: true };
  });

export const adminUpdatePaymentStatus = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        id: z.string(),
        paymentStatus: z.enum(["PENDING", "PAID", "FAILED"]),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    await prisma.order.update({ where: { id: data.id }, data: { paymentStatus: data.paymentStatus } });
    return { ok: true };
  });

export const adminListCustomers = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { prisma } = await import("@/server/db.server");
  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });
  return users.map((u: any) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    createdAt: u.createdAt.toISOString(),
    orderCount: u._count.orders,
  }));
});

export const adminStats = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { prisma } = await import("@/server/db.server");
  const [orders, productCount, customerCount, lowStock] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({
      where: { stockQuantity: { lte: 5 } },
      orderBy: { stockQuantity: "asc" },
      take: 10,
      select: { id: true, name: true, slug: true, stockQuantity: true },
    }),
  ]);
  const totalRevenue = orders.reduce((sum: number, o: any) => sum + Number(o.total), 0);

  // Revenue per day (last 14 days)
  const now = new Date();
  const days: { date: string; revenue: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, revenue: 0 });
  }
  for (const o of orders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    const bucket = days.find((d) => d.date === key);
    if (bucket) bucket.revenue += Number(o.total);
  }
  return {
    totalOrders: orders.length,
    totalRevenue,
    productCount,
    customerCount,
    lowStock,
    revenueByDay: days,
  };
});
