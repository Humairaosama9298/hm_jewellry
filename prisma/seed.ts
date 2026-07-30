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

  const materials = ["Alloy", "Stainless Steel", "Brass", "Copper", "Artificial", "Pearl", "Zircon"];
  const productsData = [
    // Rings
    { slug: "eternal-halo-ring", name: "Halo Statement Ring", category: "rings", price: 1850, material: "Zircon", desc: "A brilliant halo of simulated stones surrounds a centrepiece — timeless elegance.", featured: true, stock: 8 },
    { slug: "gold-signet-ring", name: "Classic Signet Ring", category: "rings", price: 640, material: "Brass", desc: "Solid brass signet ring with a soft polished cushion silhouette.", featured: false, stock: 15 },
    { slug: "twist-band-ring", name: "Twist Band Ring", category: "rings", price: 420, material: "Stainless Steel", desc: "Sculpted stainless steel band with an interwoven twist detail.", featured: false, stock: 22 },
    { slug: "platinum-solitaire", name: "Solitaire Statement Ring", category: "rings", price: 3200, material: "Alloy", desc: "A single brilliant simulated stone set in a slim alloy band.", featured: true, stock: 4 },
    // Necklaces
    { slug: "pearl-drop-necklace", name: "Pearl Drop Necklace", category: "necklaces", price: 780, material: "Pearl", desc: "A luminous artificial pearl on a delicate chain — a timeless look.", featured: true, stock: 12 },
    { slug: "diamond-tennis-necklace", name: "Tennis Necklace", category: "necklaces", price: 4900, material: "Zircon", desc: "Row of round simulated stones set in a polished setting — a classic statement.", featured: true, stock: 3 },
    { slug: "gold-chain-classic", name: "Classic Chain Necklace", category: "necklaces", price: 520, material: "Brass", desc: "A refined cable-link chain with polished brass finish.", featured: false, stock: 30 },
    { slug: "silver-pendant", name: "Moonstone Pendant", category: "necklaces", price: 290, material: "Stainless Steel", desc: "A rainbow moonstone cabochon suspended on a fine stainless steel chain.", featured: false, stock: 18 },
    // Earrings
    { slug: "diamond-studs", name: "Classic Stud Earrings", category: "earrings", price: 1400, material: "Zircon", desc: "Brilliant simulated stone studs set in secure four-prong settings.", featured: true, stock: 20 },
    { slug: "gold-hoops-medium", name: "Medium Hoops", category: "earrings", price: 380, material: "Alloy", desc: "Everyday medium hoops with a soft polished lustre.", featured: false, stock: 25 },
    { slug: "pearl-drop-earrings", name: "Pearl Drop Earrings", category: "earrings", price: 560, material: "Pearl", desc: "Artificial pearls suspended from delicate posts — a feminine finish.", featured: false, stock: 14 },
    { slug: "sapphire-halo-earrings", name: "Sapphire Halo Earrings", category: "earrings", price: 2100, material: "Artificial", desc: "Rich blue simulated sapphires framed by a halo of stones, set in alloy.", featured: true, stock: 6 },
    // Bracelets
    { slug: "tennis-bracelet", name: "Tennis Bracelet", category: "bracelets", price: 3800, material: "Zircon", desc: "Line of matched round simulated stones — the definitive tennis bracelet.", featured: true, stock: 5 },
    { slug: "gold-bangle", name: "Polished Bangle", category: "bracelets", price: 690, material: "Brass", desc: "Slim, softly rounded polished bangle. Stack or wear solo.", featured: false, stock: 20 },
    { slug: "silver-cuff", name: "Sculpted Cuff", category: "bracelets", price: 340, material: "Copper", desc: "A modern architectural cuff in hand-polished copper.", featured: false, stock: 16 },
    { slug: "charm-bracelet", name: "Charm Bracelet", category: "bracelets", price: 820, material: "Alloy", desc: "Delicate alloy chain with three signature charms.", featured: false, stock: 10 },
    // Watches
    { slug: "gold-dress-watch", name: "Dress Watch", category: "watches", price: 4200, material: "Alloy", desc: "Slim alloy case with a hand-stitched leather strap.", featured: true, stock: 4 },
    { slug: "silver-chronograph", name: "Chronograph Watch", category: "watches", price: 2400, material: "Stainless Steel", desc: "Precision chronograph in a brushed stainless steel case.", featured: false, stock: 8 },
    { slug: "diamond-bezel-watch", name: "Crystal Bezel Watch", category: "watches", price: 6800, material: "Zircon", desc: "Mother-of-pearl dial framed by a full simulated stone bezel.", featured: true, stock: 2 },
    { slug: "classic-dress-watch", name: "Classic Dress Watch", category: "watches", price: 1200, material: "Stainless Steel", desc: "Understated stainless steel dress watch with a champagne dial.", featured: false, stock: 6 },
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
