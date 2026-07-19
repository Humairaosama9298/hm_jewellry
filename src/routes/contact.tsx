import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — HM Jewellery" },
      { name: "description", content: "Visit our London atelier or get in touch with the HM Jewellery client team." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
      <p className="text-xs uppercase tracking-[0.3em] text-gold">Contact</p>
      <h1 className="mt-2 font-serif text-5xl">Get in touch</h1>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <div className="space-y-6 text-sm leading-relaxed">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Atelier</p>
            <p className="mt-1 font-serif text-lg">27 Bond Street, London W1S 4AQ</p>
            <p className="text-muted-foreground">Tuesday — Saturday, 10:00 — 18:00</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Client care</p>
            <p className="mt-1">client@hmjewellery.com</p>
            <p>+44 (0)20 7000 0000</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
            toast.success("Message received — we'll be in touch.");
          }}
          className="space-y-4"
        >
          <input
            required
            placeholder="Your name"
            className="w-full border border-ink/30 bg-ivory px-3 py-2 focus:border-gold focus:outline-none"
          />
          <input
            required
            type="email"
            placeholder="Email"
            className="w-full border border-ink/30 bg-ivory px-3 py-2 focus:border-gold focus:outline-none"
          />
          <textarea
            required
            rows={5}
            placeholder="How can we help?"
            className="w-full border border-ink/30 bg-ivory px-3 py-2 focus:border-gold focus:outline-none"
          />
          <button
            type="submit"
            disabled={sent}
            className="w-full border border-ink bg-ink py-3 text-sm uppercase tracking-widest text-ivory hover:bg-transparent hover:text-ink disabled:opacity-50"
          >
            {sent ? "Message sent" : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}
