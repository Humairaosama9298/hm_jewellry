export async function requireAdmin() {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

export async function requireUser() {
  const { getCurrentUser } = await import("@/server/session.server");
  const user = await getCurrentUser();
  if (!user) throw new Error("You must be signed in.");
  return user;
}