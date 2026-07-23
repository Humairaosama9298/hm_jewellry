import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/15 bg-ivory">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        <div>
          <Link to="/">
            <img
              src="/images/logo.png"
              alt="HM Jewellery Logo"
              className="h-10 w-auto"
            />
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">
            Timeless pieces, hand-finished for the moments that matter.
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
          <h5 className="mb-3 text-xs font-medium uppercase tracking-wider">Visit</h5>
          <p className="text-sm text-muted-foreground">
            Green Town<br />
            Lahore, Pakistan
          </p>
        </div>
      </div>
      <div className="border-t border-ink/10 px-4 py-4 text-center text-xs text-muted-foreground md:px-6">
        &copy; {new Date().getFullYear()} HM Jewellery. All rights reserved.
      </div>
    </footer>
  );
}
