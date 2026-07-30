import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { login } from "@/lib/auth.functions";
import { SITE_URL as SITE } from "@/lib/config";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [
      { title: "Sign in — HM Jewellery" },
      { name: "description", content: "Sign in to your HM Jewellery account to view orders, manage your wishlist, and check out faster." },
      { property: "og:title", content: "Sign in — HM Jewellery" },
      { property: "og:description", content: "Sign in to your HM Jewellery account." },
      { property: "og:url", content: `${SITE}/auth/login` },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:title", content: "Sign in — HM Jewellery" },
      { name: "twitter:description", content: "Sign in to your HM Jewellery account." },
    ],
    links: [{ rel: "canonical", href: `${SITE}/auth/login` }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const loginFn = useServerFn(login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await loginFn({ data: { email, password } });
      await qc.invalidateQueries({ queryKey: ["me"] });
      toast.success("Welcome back");
      router.navigate({ to: "/account" });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 md:px-6">
      <h1 className="font-serif text-4xl">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        No account?{" "}
        <Link to="/auth/register" className="text-gold hover:underline">
          Register
        </Link>
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-ink/30 bg-card px-3 py-3 focus:border-gold focus:outline-none"
        />
        <input
          required
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-ink/30 bg-card px-3 py-3 focus:border-gold focus:outline-none"
        />
        <button
          disabled={busy}
          className="w-full border border-ink bg-ink py-3 text-sm uppercase tracking-widest text-ivory hover:bg-transparent hover:text-ink disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

    </div>
  );
}
