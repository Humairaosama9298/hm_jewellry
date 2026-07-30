import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { submitInquiry } from "@/lib/contact.functions";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — HM Jewellery" },
      {
        name: "description",
        content:
          "Visit our atelier in Green Town, Lahore or get in touch with the HM Jewellery client team. Call 0335-1799981 or email client@hmjewellery.pk.",
      },
      { property: "og:title", content: "Contact — HM Jewellery" },
      {
        property: "og:description",
        content: "Visit our atelier in Green Town, Lahore or get in touch with the HM Jewellery client team.",
      },
      { property: "og:url", content: `${SITE}/contact` },
      { name: "twitter:title", content: "Contact — HM Jewellery" },
      {
        name: "twitter:description",
        content: "Visit our atelier in Green Town, Lahore or get in touch with the HM Jewellery client team.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE}/contact` }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const sendFn = useServerFn(submitInquiry);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await sendFn({ data: form });
      toast.success("Message received — we'll be in touch.");
      setForm({ name: "", email: "", message: "" });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not send message. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
      <p className="text-xs uppercase tracking-[0.3em] text-gold">Contact</p>
      <h1 className="mt-2 font-serif text-5xl">Get in touch</h1>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <div className="space-y-6 text-sm leading-relaxed">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Atelier</p>
            <p className="mt-1 font-serif text-lg">Green Town, Lahore</p>
            <p className="text-muted-foreground">Monday — Saturday, 11:00 — 20:00</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Client care</p>
            <p className="mt-1">client@hmjewellery.pk</p>
            <p>0335-1799981</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <input
            required
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-ink/30 bg-ivory px-3 py-2 focus:border-gold focus:outline-none"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-ink/30 bg-ivory px-3 py-2 focus:border-gold focus:outline-none"
          />
          <textarea
            required
            rows={5}
            placeholder="How can we help?"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full border border-ink/30 bg-ivory px-3 py-2 focus:border-gold focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full border border-ink bg-ink py-3 text-sm uppercase tracking-widest text-ivory hover:bg-transparent hover:text-ink disabled:opacity-50"
          >
            {busy ? "Sending…" : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}
