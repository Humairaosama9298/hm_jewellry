import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — HM Jewellery" },
      { name: "description", content: "The story of HM Jewellery — a Lahore atelier crafting fine jewellery since 1978." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <p className="text-xs uppercase tracking-[0.3em] text-gold">Our story</p>
      <h1 className="mt-2 font-serif text-5xl">Made by hand,<br /><span className="italic">worn forever.</span></h1>
      <div className="mt-10 space-y-6 leading-relaxed text-foreground/90">
        <p>
          HM Jewellery began in 1978 as a small atelier in Green Town, Lahore, dedicated to the
          idea that a piece of jewellery should tell a story — one of intention, craft, and
          the moment it was made.
        </p>
        <p>
          Nearly five decades later, every collection is still designed in our Lahore atelier and
          hand-finished by our master jewellers. We work only with recycled precious
          metals and traceable stones, and every setting is inspected under loupe before
          it leaves the workshop.
        </p>
        <p>
          Our house is founded on three commitments: material integrity, considered
          design, and a lifetime of service on every piece we make.
        </p>
      </div>
    </div>
  );
}
