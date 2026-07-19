import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(200),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(200),
});

export const register = createServerFn({ method: "POST" })
  .inputValidator((d) => registerSchema.parse(d))
  .handler(async ({ data }) => {
    const { prisma } = await import("@/server/db.server");
    const bcrypt = (await import("bcryptjs")).default;
    const { createSession, setSessionCookie } = await import("@/server/session.server");

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) throw new Error("An account with that email already exists.");
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: await bcrypt.hash(data.password, 10),
      },
    });
    const token = await createSession(user.id);
    setSessionCookie(token);
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  });

export const login = createServerFn({ method: "POST" })
  .inputValidator((d) => loginSchema.parse(d))
  .handler(async ({ data }) => {
    const { prisma } = await import("@/server/db.server");
    const bcrypt = (await import("bcryptjs")).default;
    const { createSession, setSessionCookie } = await import("@/server/session.server");

    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user) throw new Error("Invalid email or password.");
    const ok = await bcrypt.compare(data.password, user.passwordHash);
    if (!ok) throw new Error("Invalid email or password.");
    const token = await createSession(user.id);
    setSessionCookie(token);
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  });

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  const { readSessionToken, invalidateSession, clearSessionCookie } = await import(
    "@/server/session.server"
  );
  const token = readSessionToken();
  if (token) await invalidateSession(token);
  clearSessionCookie();
  return { ok: true };
});

export const getMe = createServerFn({ method: "GET" }).handler(async () => {
  const { getCurrentUser } = await import("@/server/session.server");
  return await getCurrentUser();
});
