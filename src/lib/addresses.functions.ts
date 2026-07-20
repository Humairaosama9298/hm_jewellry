import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const addressSchema = z.object({
  id: z.string().optional(),
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(1).max(20),
  country: z.string().trim().min(1).max(100),
});

async function requireUser() {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user) throw new Error("You must be signed in.");
  return user;
}

export const listAddresses = createServerFn({ method: "GET" }).handler(async () => {
  const user = await requireUser();
  const { prisma } = await import("@/server/db.server");
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: { id: "desc" },
  });
  return addresses.map((a: any) => ({
    id: a.id,
    line1: a.line1,
    line2: a.line2 ?? "",
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
  }));
});

export const upsertAddress = createServerFn({ method: "POST" })
  .validator((d) => addressSchema.parse(d))
  .handler(async ({ data }) => {
    const user = await requireUser();
    const { prisma } = await import("@/server/db.server");
    const { id, ...rest } = data;
    if (id) {
      const existing = await prisma.address.findFirst({ where: { id, userId: user.id } });
      if (!existing) throw new Error("Address not found");
      const saved = await prisma.address.update({ where: { id }, data: rest });
      return { id: saved.id };
    }
    const saved = await prisma.address.create({ data: { ...rest, userId: user.id } });
    return { id: saved.id };
  });

export const deleteAddress = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const user = await requireUser();
    const { prisma } = await import("@/server/db.server");
    const existing = await prisma.address.findFirst({ where: { id: data.id, userId: user.id } });
    if (!existing) throw new Error("Address not found");
    await prisma.address.delete({ where: { id: data.id } });
    return { ok: true };
  });
