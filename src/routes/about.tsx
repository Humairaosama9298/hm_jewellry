import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — HM Jewellery" },
      {
        name: "description",
        content:
          "The story of HM Jewellery — a Lahore atelier crafting the latest fashion jewellery since 1978.",
      },
      { property: "og:title", content: "About — HM Jewellery" },
      {
        property: "og:description",
        content: "The story of HM Jewellery — a Lahore atelier crafting the latest fashion jewellery since 1978.",
      },
      { property: "og:url", content: `${SITE}/about` },
      { name: "twitter:title", content: "About — HM Jewellery" },
      {
        name: "twitter:description",
        content: "The story of HM Jewellery — a Lahore atelier crafting the latest fashion jewellery since 1978.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE}/about` }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <p className="text-xs uppercase tracking-[0.3em] text-gold">OUR STORY</p>
      <h1 className="mt-2 font-serif text-5xl">Our <br /><span className="italic">Story</span></h1>
      <div className="mt-10 space-y-6 leading-relaxed text-foreground/90">
        <p>
          HM Jewellery was founded with a vision to make the latest elegant jewellery accessible without compromising on quality. We carefully select every collection to ensure elegance, durability, and exceptional craftsmanship.
        </p>
        <p>
          Every jewellery piece represents beauty, confidence, and unforgettable memories that last a lifetime.
        </p>
      </div>
    </div>
  );
}
