import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listProducts, listCategories } from "@/lib/products.functions";
import { ProductCard } from "@/components/site/ProductCard";
import { Truck, Gem, ShieldCheck, RefreshCw, BadgeCheck, Sparkles, Headphones } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { SITE_URL as SITE } from "@/lib/config";

const featuredQuery = queryOptions({
  queryKey: ["products", "featured"],
  queryFn: () => listProducts({ data: { featuredOnly: true, limit: 8 } }),
});
const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: () => listCategories(),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HM Jewellery — Timeless Fashion Jewellery in Lahore" },
      {
        name: "description",
        content:
          "Discover the latest fashion jewellery at HM Jewellery in Lahore. Beautifully designed rings, necklaces, earrings and watches. Timeless pieces for every occasion.",
      },
      { property: "og:title", content: "HM Jewellery — Timeless Fashion Jewellery in Lahore" },
      {
        property: "og:description",
        content:
          "Discover the latest fashion jewellery at HM Jewellery in Lahore. Beautifully designed rings, necklaces, earrings and watches.",
      },
      { property: "og:url", content: `${SITE}/` },
      { name: "twitter:title", content: "HM Jewellery — Timeless Fashion Jewellery in Lahore" },
      {
        name: "twitter:description",
        content:
          "Discover the latest fashion jewellery at HM Jewellery in Lahore. Beautifully designed rings, necklaces, earrings and watches.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "Do you offer Cash on Delivery?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes, we currently offer Cash on Delivery (COD) across Pakistan.",
              },
            },
            {
              "@type": "Question",
              name: "How long does delivery take?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Domestic orders within Pakistan typically arrive within 3–5 business days. International orders take 7–14 business days depending on the destination.",
              },
            },
            {
              "@type": "Question",
              name: "What is your return policy?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "We offer a 7-day hassle-free return from the date of delivery. Items must be unworn and in their original packaging. We provide complimentary pickup and a full refund once the item is inspected. Custom-made pieces are non-returnable.",
              },
            },
            {
              "@type": "Question",
              name: "What kind of jewellery do you offer?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "We offer high-quality fashion jewellery designed for everyday wear and special occasions. Every piece is carefully selected to provide stylish designs, excellent finishing, and great value.",
              },
            },
            {
              "@type": "Question",
              name: "How should I care for my jewellery?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "To keep your jewellery looking its best, avoid contact with water, perfume, and harsh chemicals. Store pieces separately in a soft pouch or box. For light cleaning, gently wipe with a soft dry cloth. For any concerns, contact us at +92 335 1799981.",
              },
            },
          ],
        }),
      },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(featuredQuery);
    context.queryClient.ensureQueryData(categoriesQuery);
  },
  component: HomePage,
});

function HomePage() {
  const { data: featured } = useSuspenseQuery(featuredQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-150 overflow-hidden md:min-h-screen">
        <img
          src="/images/banners/banner_1.jpg"
          alt="Featured HM Jewellery piece"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/45 via-40% to-transparent" />
        <div className="relative flex h-full min-h-[inherit] items-center px-4 md:px-12 lg:px-20 xl:px-28">
          <div className="flex max-w-xl flex-col gap-6 animate-fade-in-up">
            <div className="h-px w-20 bg-[#C89B3C]/60" />

            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.3em] text-[#C89B3C]">
                WELCOME TO HM JEWELLERY
              </p>
              <div className="h-px w-12 bg-[#C89B3C]/40" />
            </div>

            <h1 className="font-serif text-4xl leading-[1.1] text-white sm:text-5xl md:text-7xl">
              Latest
              <br />
              <span className="text-[#C89B3C]">Elegant</span>
              <br />
              Jewellery
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#F3F3F3] sm:text-lg">
              Discover the latest fashion jewellery crafted with timeless elegance, exceptional
              quality, and refined craftsmanship. Find the perfect piece for every celebration.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/shop"
                className="inline-flex h-12 items-center rounded-[10px] bg-[#C89B3C] px-6 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-lg shadow-[#C89B3C]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B8892E] hover:shadow-xl hover:shadow-[#C89B3C]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] focus-visible:ring-offset-2 focus-visible:ring-offset-black/80 sm:h-14 sm:px-8 sm:text-sm"
              >
                EXPLORE OUR COLLECTION<span aria-hidden="true"> ✨</span>
              </Link>
              <Link
                to="/about"
                className="inline-flex h-12 items-center rounded-[10px] border border-[#C89B3C] bg-transparent px-6 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-all duration-300 hover:bg-[#C89B3C]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C] focus-visible:ring-offset-2 focus-visible:ring-offset-black/80 sm:h-14 sm:px-8 sm:text-sm"
              >
                OUR STORY
              </Link>
            </div>

            <div className="h-px w-20 bg-[#C89B3C]/60" />
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="border-y border-ink/10 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            <div className="group flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <Truck className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-4 font-serif text-lg">Fast Delivery</h3>
              <p className="mt-1.5 max-w-45 text-xs leading-relaxed text-muted-foreground">
                Complimentary shipping on all orders, signed for and insured worldwide.
              </p>
            </div>

            <div className="group flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <Gem className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-4 font-serif text-lg">Premium Quality</h3>
              <p className="mt-1.5 max-w-45 text-xs leading-relaxed text-muted-foreground">
                Quality materials, carefully selected for every piece we create.
              </p>
            </div>

            <div className="group flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <ShieldCheck className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-4 font-serif text-lg">Secure Checkout</h3>
              <p className="mt-1.5 max-w-45 text-xs leading-relaxed text-muted-foreground">
                Encrypted payments with SSL protection for a safe and secure shopping experience.
              </p>
            </div>

            <div className="group flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <RefreshCw className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-4 font-serif text-lg">Easy Returns</h3>
              <p className="mt-1.5 max-w-45 text-xs leading-relaxed text-muted-foreground">
                Hassle-free 7-day return policy with complimentary pickup from your doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-3xl md:text-4xl">Shop by category</h2>
          <Link to="/shop" className="text-sm uppercase tracking-wider text-gold hover:underline">
            View all &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/shop/$category"
              params={{ category: c.slug }}
              className="group border border-ink/20 p-6 text-center transition-colors hover:border-gold hover:bg-card"
            >
              <p className="font-serif text-xl">{c.name}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                {c.productCount} pieces
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-3xl md:text-4xl">Featured pieces</h2>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              slug={p.slug}
              name={p.name}
              price={p.price}
              image={p.images[0] ?? ""}
              material={p.material}
            />
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-12 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Testimonials</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl">What Our Customers Say</h2>
          <div className="mt-5 flex items-center justify-center gap-3">
            <div className="flex gap-1">
              <span className="text-xl text-[#C89B3C]">★</span>
              <span className="text-xl text-[#C89B3C]">★</span>
              <span className="text-xl text-[#C89B3C]">★</span>
              <span className="text-xl text-[#C89B3C]">★</span>
              <span className="text-xl text-[#C89B3C]">★</span>
            </div>
            <span className="font-serif text-2xl text-ink">4.9</span>
            <span className="self-end pb-0.5 text-sm text-muted-foreground">/ 5</span>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">Based on verified customer reviews</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "Ayesha Khan",
              text: "Quality bohat achi hai, ring bilkul pictures jaisi thi. Colour bhi perfect hai. Highly recommended!",
            },
            {
              name: "Fatima Ahmed",
              text: "Anniversary gift ke liye liya tha aur wife bohat khush hui. Packaging itni elegant thi ke gift karne mein bohat acha laga.",
            },
            {
              name: "Maryam Ali",
              text: "Bracelet ka weight aur finishing dono top-notch hai. Har link perfectly finished hai, bohat premium feel hai.",
            },
            {
              name: "Hafsa Malik",
              text: "Customer support ne ring resize karne mein bohat help ki, ek hi din mein kaam ho gaya. Har sawal ka time par jawab mila.",
            },
            {
              name: "Zainab Sheikh",
              text: "Ye designs real mein aur bhi zyada beautiful hain. Quality dekh ke confidence agaya purchase mein.",
            },
            {
              name: "Sara Noor",
              text: "Teen baar order kiya hai aur har baar quality consistently achi hai. Handwritten note ne unboxing ko special bana diya.",
            },
          ].map((r, i) => (
            <div
              key={i}
              className="border border-ink/15 bg-background p-6 transition-all duration-300 hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5"
            >
              <div className="flex gap-1">
                <span className="text-base text-[#C89B3C]">★</span>
                <span className="text-base text-[#C89B3C]">★</span>
                <span className="text-base text-[#C89B3C]">★</span>
                <span className="text-base text-[#C89B3C]">★</span>
                <span className="text-base text-[#C89B3C]">★</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{r.text}&rdquo;
              </p>
              <div className="mt-5 flex items-center gap-2">
                <span className="font-serif text-base text-ink">{r.name}</span>
                <BadgeCheck className="h-4 w-4 text-gold" />
                <span className="text-[10px] uppercase tracking-wider text-gold">
                  Verified Buyer
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="border-y border-ink/10 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
          <div className="mb-12 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Why HM Jewellery</p>
            <h2 className="mt-2 font-serif text-3xl md:text-4xl">Designed for a Lifetime</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
              Every piece is crafted with uncompromising attention to quality, ensuring it remains
              as brilliant as the day you first wore it.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="group border border-ink/15 bg-background p-8 text-center transition-all duration-300 hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <BadgeCheck className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-5 font-serif text-xl">Quality Materials</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every piece is quality checked to ensure the best finish and lasting wear.
              </p>
            </div>

            <div className="group border border-ink/15 bg-background p-8 text-center transition-all duration-300 hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <Gem className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-5 font-serif text-xl">Expert Craftsmanship</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Beautifully designed by skilled artisans with a passion for creating elegant
                jewellery.
              </p>
            </div>

            <div className="group border border-ink/15 bg-background p-8 text-center transition-all duration-300 hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <Sparkles className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-5 font-serif text-xl">Lifetime Shine</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Complimentary cleaning and polishing for life, so your jewellery always looks its
                best.
              </p>
            </div>

            <div className="group border border-ink/15 bg-background p-8 text-center transition-all duration-300 hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 bg-background transition-all duration-300 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/10">
                <Headphones className="h-6 w-6 text-ink/60 transition-colors duration-300 group-hover:text-gold" />
              </div>
              <h3 className="mt-5 font-serif text-xl">Dedicated Support</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Personal client advisors available seven days a week for sizing, repairs, and
                enquiries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-16 md:px-6 md:py-20">
        <div className="mb-12 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Support</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl">Frequently Asked Questions</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
            Everything you need to know about shopping with HM Jewellery.
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-0" className="border-b border-ink/15">
            <AccordionTrigger className="py-5 font-serif text-lg text-ink hover:text-gold hover:no-underline">
              Do you offer Cash on Delivery?
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
              Yes, we currently offer Cash on Delivery (COD) across Pakistan.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-1" className="border-b border-ink/15">
            <AccordionTrigger className="py-5 font-serif text-lg text-ink hover:text-gold hover:no-underline">
              How long does delivery take?
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
              Domestic orders within Pakistan typically arrive within 3&ndash;5 business days.
              International orders take 7&ndash;14 business days depending on the destination. All
              orders are shipped fully insured.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2" className="border-b border-ink/15">
            <AccordionTrigger className="py-5 font-serif text-lg text-ink hover:text-gold hover:no-underline">
              What is your return policy?
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
              We offer a 7-day hassle-free return from the date of delivery. Items must be unworn
              and in their original packaging. We provide complimentary pickup and a full refund
              once the item is inspected. Custom-made pieces are non-returnable.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3" className="border-b border-ink/15">
            <AccordionTrigger className="py-5 font-serif text-lg text-ink hover:text-gold hover:no-underline">
              What kind of jewellery do you offer?
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
              We offer high-quality fashion jewellery designed for everyday wear and special
              occasions. Every piece is carefully selected to provide stylish designs, excellent
              finishing, and great value.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4" className="border-b border-ink/15">
            <AccordionTrigger className="py-5 font-serif text-lg text-ink hover:text-gold hover:no-underline">
              How should I care for my jewellery?
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
              To keep your jewellery looking its best, avoid contact with water, perfume, and harsh
              chemicals. Store pieces separately in a soft pouch or box. For light cleaning, gently
              wipe with a soft dry cloth. For any concerns, contact us at +92 335 1799981.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Trust band */}
      <section className="border-t border-ink/15 bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-center md:grid-cols-3 md:px-6">
          <div>
            <p className="font-serif text-xl">Ethically sourced</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Beautiful designs & lasting quality.
            </p>
          </div>
          <div>
            <p className="font-serif text-xl">Lifetime service</p>
            <p className="mt-1 text-sm text-muted-foreground">Complimentary cleaning & resizing.</p>
          </div>
          <div>
            <p className="font-serif text-xl">Complimentary shipping</p>
            <p className="mt-1 text-sm text-muted-foreground">Signed for, insured, worldwide.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
