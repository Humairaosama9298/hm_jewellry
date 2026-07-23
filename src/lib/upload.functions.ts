import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { put } from "@vercel/blob";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

async function requireAdmin() {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

const uploadSchema = z.object({
  images: z
    .array(
      z.object({
        name: z.string().min(1),
        base64: z.string().min(1),
        type: z.enum(ALLOWED_TYPES),
      }),
    )
    .min(1)
    .max(10),
});

export const adminUploadImages = createServerFn({ method: "POST" })
  .validator((d: unknown) => uploadSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();

    const paths: string[] = [];

    for (const img of data.images) {
      const buffer = Buffer.from(img.base64, "base64");
      if (buffer.length > MAX_FILE_SIZE)
        throw new Error(`File exceeds the 5 MB limit.`);
      const ext = img.type.split("/")[1];
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const blob = await put(filename, buffer, {
        access: "public",
        contentType: img.type,
      });
      paths.push(blob.url);
    }

    return { paths };
  });
