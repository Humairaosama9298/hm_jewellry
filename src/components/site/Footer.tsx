import { Link } from "@tanstack/react-router";
import { Facebook, Instagram } from "lucide-react";

const socialLinks = [
  {
    href: "https://www.facebook.com/share/18xFmgcqef/",
    label: "Facebook",
    icon: Facebook,
  },
  {
    href: "https://www.tiktok.com/@hm.jewellery2?_r=1&_t=ZS-98K904157rw",
    label: "TikTok",
    icon: ({ className }: { className?: string }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.87 2.89 2.89 0 0 1-2.88-2.87 2.89 2.89 0 0 1 2.88-2.88c.49 0 .95.13 1.35.35V8.72a6.38 6.38 0 0 0-1.35-.17A6.34 6.34 0 0 0 0 14.89 6.34 6.34 0 0 0 6.34 21.22 6.34 6.34 0 0 0 12.68 14.89V9.17a8.37 8.37 0 0 0 4.95 1.55V7.35a4.82 4.82 0 0 1-2.04-.66Z" />
      </svg>
    ),
  },
  {
    href: "https://www.instagram.com/",
    label: "Instagram",
    icon: Instagram,
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/15 bg-ivory">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        <div>
          <Link to="/">
            <img
              src="/images/logo.png"
              alt="HM Jewellery Logo"
              className="h-16 w-auto md:h-[72px] lg:h-20"
            />
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">
            Timeless pieces, beautifully designed for the moments that matter.
          </p>
        </div>
        <div>
          <h5 className="mb-3 text-xs font-medium uppercase tracking-wider">Shop</h5>
          <ul className="space-y-2 text-sm">
            <li><Link to="/shop/$category" params={{ category: "rings" }} className="hover:text-gold">Rings</Link></li>
            <li><Link to="/shop/$category" params={{ category: "necklaces" }} className="hover:text-gold">Necklaces</Link></li>
            <li><Link to="/shop/$category" params={{ category: "earrings" }} className="hover:text-gold">Earrings</Link></li>
            <li><Link to="/shop/$category" params={{ category: "bracelets" }} className="hover:text-gold">Bracelets</Link></li>
            <li><Link to="/shop/$category" params={{ category: "watches" }} className="hover:text-gold">Watches</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="mb-3 text-xs font-medium uppercase tracking-wider">Company</h5>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-gold">About</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
            <li><Link to="/account" className="hover:text-gold">My Account</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="mb-3 text-xs font-medium uppercase tracking-wider">Follow Us</h5>
          <div className="flex gap-3">
            {socialLinks.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold text-muted-foreground transition-all duration-300 hover:border-gold hover:text-gold hover:shadow-lg hover:shadow-gold/10"
              >
                <s.icon className="h-4 w-4 text-gold md:h-5 md:w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-ink/10 px-4 py-4 text-center text-xs text-muted-foreground md:px-6">
        &copy; {new Date().getFullYear()} HM Jewellery. All rights reserved.
      </div>
    </footer>
  );
}
