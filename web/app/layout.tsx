import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Outfit Store",
  description: "Smart outfit builder and size-confidence storefront",
};

const links = [
  { href: "/", label: "Shop" },
  { href: "/outfit-builder", label: "Outfit Builder" },
  { href: "/size-advisor", label: "Size Advisor" },
  { href: "/cart", label: "Cart" },
  { href: "/orders", label: "Orders" },
  { href: "/insights", label: "Insights" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="border-b">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">
            <span className="mr-auto text-xl font-bold text-pink-600">Pixel & Pattern</span>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-pink-600">
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}