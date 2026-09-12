import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
  type RouterState,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SITE_URL } from "@/lib/config";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Toaster } from "sonner";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { NavigationProgress } from "@/components/site/NavigationProgress";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-7xl">404</h1>
        <p className="mt-4 text-muted-foreground">This page could not be found.</p>
        <Link
          to="/"
          className="mt-6 inline-block border border-ink px-6 py-3 text-sm uppercase tracking-wider hover:bg-ink hover:text-ivory"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const err = error instanceof Error ? error : new Error(String(error));
  console.error(err);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(err, { boundary: "tanstack_root_error_component" });
  }, [err]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-3xl">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{err.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 border border-ink px-6 py-3 text-sm uppercase tracking-wider hover:bg-ink hover:text-ivory"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: (ctx: any) => {
    const path = ((ctx?.location?.pathname ?? "/") + (ctx?.location?.search ?? "")) || "/";
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "HM Jewellery — Timeless Fashion Jewellery" },
        {
          name: "description",
          content:
            "HM Jewellery — Beautifully Designed rings, necklaces, earrings, bracelets and watches. Timeless pieces for every occasion.",
        },
        { property: "og:title", content: "HM Jewellery — Timeless Fashion Jewellery" },
        {
          property: "og:description",
          content:
            "HM Jewellery — Beautifully Designed rings, necklaces, earrings, bracelets and watches. Timeless pieces for every occasion.",
        },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "HM Jewellery" },
        { property: "og:url", content: `${SITE_URL}${path}` },
        { property: "og:image", content: `${SITE_URL}/images/logo.png` },
        { property: "og:image:width", content: "400" },
        { property: "og:image:height", content: "400" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "HM Jewellery — Timeless Fashion Jewellery" },
        {
          name: "twitter:description",
          content:
            "HM Jewellery — Beautifully Designed rings, necklaces, earrings, bracelets and watches. Timeless pieces for every occasion.",
        },
        { name: "twitter:image", content: `${SITE_URL}/images/logo.png` },
        { name: "robots", content: "index, follow" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap",
        },
        { rel: "canonical", href: `${SITE_URL}${path}` },
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/manifest.json" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "HM Jewellery",
            url: SITE_URL,
            logo: `${SITE_URL}/images/logo.png`,
            contactPoint: {
              "@type": "ContactPoint",
              telephone: "+92-335-1799981",
              contactType: "customer service",
            },
            address: {
              "@type": "PostalAddress",
              addressLocality: "Lahore",
              addressCountry: "PK",
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "HM Jewellery",
            url: SITE_URL,
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${SITE_URL}/shop/?search={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          }),
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationProgress />
      <div className="flex min-h-screen flex-col">
        {isAdmin ? null : <Header />}
        <main className="flex-1">
          <Outlet />
        </main>
        {isAdmin ? null : <Footer />}
      </div>
      {isAdmin ? null : <WhatsAppButton />}
      <Toaster position="bottom-right" richColors />
    </QueryClientProvider>
  );
}
