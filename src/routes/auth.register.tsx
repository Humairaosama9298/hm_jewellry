import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { register } from "@/lib/auth.functions";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Create account — HM Jewellery" },
      { name: "description", content: "Create your HM Jewellery account for faster checkout, order history, and a personal wishlist." },
      { property: "og:title", content: "Create account — HM Jewellery" },
      { property: "og:description", content: "Create your HM Jewellery account." },
      { property: "og:url", content: `${SITE}/auth/register` },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Create account — HM Jewellery" },
      { name: "twitter:description", content: "Create your HM Jewellery account." },
    ],
    links: [{ rel: "canonical", href: `${SITE}/auth/register` }],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const registerFn = useServerFn(register);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await registerFn({ data: form });
      await qc.invalidateQueries({ queryKey: ["me"] });
      toast.success("Welcome");
      router.navigate({ to: "/account" });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not create account");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 md:px-6">
      <h1 className="font-serif text-4xl">Create account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Already registered?{" "}
        <Link to="/auth/login" className="text-gold hover:underline">
          Sign in
        </Link>
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <input
          required
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-ink/30 bg-card px-3 py-3 focus:border-gold focus:outline-none"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border border-ink/30 bg-card px-3 py-3 focus:border-gold focus:outline-none"
        />
        <input
          required
          type="password"
          minLength={8}
          placeholder="Password (min 8 characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border border-ink/30 bg-card px-3 py-3 focus:border-gold focus:outline-none"
        />
        <button
          disabled={busy}
          className="w-full border border-ink bg-ink py-3 text-sm uppercase tracking-widest text-ivory hover:bg-transparent hover:text-ink disabled:opacity-50"
        >
          {busy ? "Creating…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
