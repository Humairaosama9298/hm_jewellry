import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inquirySchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  message: z.string().trim().min(1).max(5000),
});

export const submitInquiry = createServerFn({ method: "POST" })
  .validator((d) => inquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { prisma } = await import("@/server/db.server");
    await prisma.contactInquiry.create({ data });
    return { ok: true };
  });

async function requireAdmin() {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

export const adminListInquiries = createServerFn({ method: "GET" })
  .validator((d: string | undefined) => d)
  .handler(async ({ data: search }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};
    const inquiries = await prisma.contactInquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return inquiries.map((i: any) => ({
      id: i.id,
      name: i.name,
      email: i.email,
      message: i.message,
      read: i.read,
      createdAt: i.createdAt.toISOString(),
    }));
  });

export const adminUpdateInquiryStatus = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string(), read: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    await prisma.contactInquiry.update({
      where: { id: data.id },
      data: { read: data.read },
    });
    return { ok: true };
  });

export const adminDeleteInquiry = createServerFn({ method: "POST" })
  .validator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { prisma } = await import("@/server/db.server");
    await prisma.contactInquiry.delete({ where: { id: data.id } });
    return { ok: true };
  });
