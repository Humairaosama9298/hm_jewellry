import { createRequire } from "module";
const _require = createRequire(import.meta.url);
const { PrismaClient } = _require("../../prisma/generated/client/index.js");
import { PrismaNeon } from "@prisma/adapter-neon";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

function makeClient() {
  const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
  return new PrismaClient({ adapter });
}

export const prisma: PrismaClient = globalThis.__prisma ?? makeClient();
if (process.env.NODE_ENV !== "production") {
  globalThis.__prisma = prisma;
}
