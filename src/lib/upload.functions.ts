import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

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
        type: z.string().min(1),
      }),
    )
    .min(1)
    .max(10),
});

export const adminUploadImages = createServerFn({ method: "POST" })
  .validator((d: unknown) => uploadSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const paths: string[] = [];

    for (const img of data.images) {
      const ext = img.name.split(".").pop() ?? "jpg";
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const buffer = Buffer.from(img.base64, "base64");
      await writeFile(path.join(uploadDir, filename), buffer);
      paths.push(`/uploads/${filename}`);
    }

    return { paths };
  });
