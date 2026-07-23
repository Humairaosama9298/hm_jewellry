import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const IMG = {
  rings: [
    "/images/products/rings.jpg",
    "/images/products/diamond-ring.jpg",
    "/images/products/diamond-ring.webp",
    "/images/products/golden-ring.jpg",
    "/images/products/name_ring.jpg",
    "/images/products/couple_ring.jpg",
    "/images/products/couple_ring2.webp",
    "/images/products/in2.jpg",
  ],
  necklaces: [
    "/images/products/pearl-nacklace.jpg",
    "/images/products/nacklace.jpg",
    "/images/products/chain.jpg",
    "/images/products/chain1.jpg",
    "/images/products/chain3.jpg",
    "/images/products/chain-6.jpg",
    "/images/products/chain4.jpg",
    "/images/products/chain7.jpg",
    "/images/products/gold-pendant.jpg",
    "/images/products/green_nacklace.jpg",
    "/images/products/bridal-nacklace.jpg",
  ],
  earrings: [
    "/images/products/diamond-earning.jpg",
    "/images/products/earnings.jpg",
    "/images/products/earings.avif",
    "/images/products/gold-earning.jpg",
  ],
  bracelets: [
    "/images/products/bracelets.jpg",
    "/images/products/braclate.avif",
    "/images/products/bangles.webp",
    "/images/products/goldplated.jpg",
  ],
  watches: [
    "/images/products/women_watch.jpg",
    "/images/products/set.webp",
    "/images/products/set4.webp",
    "/images/products/set1.jpg",
    "/images/products/set3.jpg",
    "/images/products/set8.webp",
    "/images/products/multi-set.jpg",
    "/images/products/bridal-sets.jpg",
  ],
};

async function main() {
  console.log("Seeding...");

  const cats = [
    { name: "Rings", slug: "rings" },
    { name: "Necklaces", slug: "necklaces" },
    { name: "Earrings", slug: "earrings" },
    { name: "Bracelets", slug: "bracelets" },
    { name: "Watches", slug: "watches" },
  ];
  const catRecords: Record<string, string> = {};
  for (const c of cats) {
    const existing = await prisma.category.findUnique({ where: { slug: c.slug } });
    const rec = existing ?? (await prisma.category.create({ data: c }));
    catRecords[c.slug] = rec.id;
  }

  const materials = ["Gold", "Silver", "Platinum", "Diamond"];
  const productsData = [
    // Rings
    { slug: "eternal-halo-ring", name: "Eternal Halo Ring", category: "rings", price: 1850, material: "Diamond", desc: "A brilliant halo of pavé diamonds surrounds a solitaire centre stone.", featured: true, stock: 8 },
    { slug: "gold-signet-ring", name: "Classic Gold Signet", category: "rings", price: 640, material: "Gold", desc: "Solid 18k gold signet ring, hand-polished with a soft cushion silhouette.", featured: false, stock: 15 },
    { slug: "twist-band-ring", name: "Twist Band", category: "rings", price: 420, material: "Silver", desc: "Sculpted sterling silver band with an interwoven twist detail.", featured: false, stock: 22 },
    { slug: "platinum-solitaire", name: "Platinum Solitaire", category: "rings", price: 3200, material: "Platinum", desc: "A single, flawless brilliant-cut stone set in a slim platinum band.", featured: true, stock: 4 },
    // Necklaces
    { slug: "pearl-drop-necklace", name: "Pearl Drop Necklace", category: "necklaces", price: 780, material: "Gold", desc: "A luminous freshwater pearl on a delicate 18k gold chain.", featured: true, stock: 12 },
    { slug: "diamond-tennis-necklace", name: "Diamond Tennis Necklace", category: "necklaces", price: 4900, material: "Diamond", desc: "Row of round-cut diamonds set in white gold — a timeless statement.", featured: true, stock: 3 },
    { slug: "gold-chain-classic", name: "Classic Gold Chain", category: "necklaces", price: 520, material: "Gold", desc: "A refined cable-link chain in polished 14k gold.", featured: false, stock: 30 },
    { slug: "silver-pendant", name: "Silver Moonstone Pendant", category: "necklaces", price: 290, material: "Silver", desc: "A rainbow moonstone cabochon suspended on a fine sterling chain.", featured: false, stock: 18 },
    // Earrings
    { slug: "diamond-studs", name: "Classic Diamond Studs", category: "earrings", price: 1400, material: "Diamond", desc: "Brilliant-cut diamond studs set in secure four-prong platinum.", featured: true, stock: 20 },
    { slug: "gold-hoops-medium", name: "Gold Hoops (Medium)", category: "earrings", price: 380, material: "Gold", desc: "Everyday 14k gold hoops with a soft, hand-finished lustre.", featured: false, stock: 25 },
    { slug: "pearl-drop-earrings", name: "Pearl Drop Earrings", category: "earrings", price: 560, material: "Gold", desc: "South Sea pearls suspended from delicate gold posts.", featured: false, stock: 14 },
    { slug: "sapphire-halo-earrings", name: "Sapphire Halo Earrings", category: "earrings", price: 2100, material: "Platinum", desc: "Rich blue sapphires framed by a diamond halo, set in platinum.", featured: true, stock: 6 },
    // Bracelets
    { slug: "tennis-bracelet", name: "Diamond Tennis Bracelet", category: "bracelets", price: 3800, material: "Diamond", desc: "Line of matched round-brilliant diamonds — the definitive tennis bracelet.", featured: true, stock: 5 },
    { slug: "gold-bangle", name: "Polished Gold Bangle", category: "bracelets", price: 690, material: "Gold", desc: "Slim, softly rounded 14k gold bangle. Stack or wear solo.", featured: false, stock: 20 },
    { slug: "silver-cuff", name: "Sculpted Silver Cuff", category: "bracelets", price: 340, material: "Silver", desc: "A modern architectural cuff in hand-forged sterling silver.", featured: false, stock: 16 },
    { slug: "charm-bracelet", name: "Gold Charm Bracelet", category: "bracelets", price: 820, material: "Gold", desc: "Delicate 18k gold chain with three hand-set signature charms.", featured: false, stock: 10 },
    // Watches
    { slug: "gold-dress-watch", name: "Gold Dress Watch", category: "watches", price: 4200, material: "Gold", desc: "Slim 18k gold case with a hand-stitched leather strap.", featured: true, stock: 4 },
    { slug: "silver-chronograph", name: "Silver Chronograph", category: "watches", price: 2400, material: "Silver", desc: "Precision Swiss chronograph in a brushed steel case.", featured: false, stock: 8 },
    { slug: "diamond-bezel-watch", name: "Diamond Bezel Watch", category: "watches", price: 6800, material: "Diamond", desc: "Mother-of-pearl dial framed by a full diamond bezel.", featured: true, stock: 2 },
    { slug: "classic-dress-watch", name: "Classic Dress Watch", category: "watches", price: 1200, material: "Platinum", desc: "Understated platinum-cased dress watch with a champagne dial.", featured: false, stock: 6 },
  ];

  for (const p of productsData) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) continue;
    const imgs = (IMG as any)[p.category] as string[];
    await prisma.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        description: p.desc,
        price: p.price,
        material: p.material,
        categoryId: catRecords[p.category],
        images: imgs.slice(0, 3),
        stockQuantity: p.stock,
        isFeatured: p.featured,
      },
    });
  }

  // Admin
  const oldAdminEmail = "admin@hmjewellery.local";
  const newAdminEmail = "osamasheikh815@gmail.com";
  const newAdminPass = "Ozil!2345";
  const oldAdmin = await prisma.user.findUnique({ where: { email: oldAdminEmail } });
  if (oldAdmin) {
    await prisma.user.update({
      where: { email: oldAdminEmail },
      data: {
        email: newAdminEmail,
        passwordHash: await bcrypt.hash(newAdminPass, 10),
      },
    });
    console.log(`Admin updated to ${newAdminEmail}`);
  } else {
    await prisma.user.upsert({
      where: { email: newAdminEmail },
      update: { passwordHash: await bcrypt.hash(newAdminPass, 10) },
      create: {
        email: newAdminEmail,
        name: "HM Admin",
        role: "ADMIN",
        passwordHash: await bcrypt.hash(newAdminPass, 10),
      },
    });
    console.log(`Admin: ${newAdminEmail} / ${newAdminPass}`);
  }

  const customerEmail = "customer@hmjewellery.local";
  const existingCustomer = await prisma.user.findUnique({ where: { email: customerEmail } });
  if (!existingCustomer) {
    await prisma.user.create({
      data: {
        email: customerEmail,
        name: "Demo Customer",
        role: "CUSTOMER",
        passwordHash: await bcrypt.hash("Customer!2345", 10),
      },
    });
  }

  const productCount = await prisma.product.count();
  console.log(`Seed complete: ${productCount} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
