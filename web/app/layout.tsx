import type { Metadata } from "next";
import { Assistant } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const font = Assistant({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MYNTRA:StyleFit",
  description: "Smart outfit builder and size-confidence storefront",
};

const links = [
  { href: "/", label: "Shop" },
  { href: "/outfit-builder", label: "Outfit Builder" },
  { href: "/size-advisor", label: "Size Advisor" },
  { href: "/cart", label: "Cart" },
  { href: "/orders", label: "Orders" },
  { href: "/feedback", label: "Feedback" },
  { href: "/insights", label: "Insights" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={font.className}>
        <nav className="bg-white shadow-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 p-4 font-semibold">
            <span className="mr-auto text-2xl font-extrabold text-pink-600 transition hover:-translate-y-1">
              StyleStore{" "}
              <span className="text-sm text-gray-500">for Myntra</span>
            </span>

            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="hover:text-pink-600"
              >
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