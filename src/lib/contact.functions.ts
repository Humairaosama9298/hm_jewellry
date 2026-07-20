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
