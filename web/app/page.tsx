"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  occasion: string;
  price: number;
  sizes: string[];
  image: string;
};

type CartItem = { productId: number; size: string; quantity: number };
type SizeProfile = { recommendedSize: string; confidence: number };

const categories = ["Top", "Bottom", "Footwear", "Accessory"];
const occasions = ["Casual", "Ethnic", "Party", "Office"];

function Menu({ label, options, value, open, onToggle, onChange }: { label: string; options: string[]; value: string; open: boolean; onToggle: () => void; onChange: (v: string) => void }) {
  const isSize = label === "Size";
  const active = value !== "All";

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`rounded-full border px-5 py-2 text-sm font-semibold ${
          active || open ? "border-pink-600 bg-pink-50 text-pink-600" : "border-gray-300 bg-white"
        }`}
      >
        {active ? `${label}: ${value}` : label} {open ? "▴" : "▾"}
      </button>
      {open && (
        <div
          className={`absolute left-0 z-20 mt-2 rounded-2xl border border-pink-100 bg-white p-3 shadow-xl ${
            isSize ? "grid w-64 grid-cols-4 gap-2" : "w-44 space-y-1"
          }`}
        >
          {["All", ...options].map((o) => (
            <button
              key={o}
              onClick={() => onChange(o)}
              className={`text-sm font-semibold ${
                isSize ? "h-11 rounded-full border" : "block w-full rounded-lg px-3 py-2 text-left"
              } ${
                value === o
                  ? "border-pink-600 bg-pink-600 text-white"
                  : "border-gray-300 hover:bg-pink-50 hover:text-pink-600"
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [occasion, setOccasion] = useState("All");
  const [size, setSize] = useState("All");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [openMenu, setOpenMenu] = useState("");
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState<SizeProfile | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: Product[]) => setProducts(data))
      .catch(() => setMessage("Could not load products"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("userSizeProfile");
    if (saved) setProfile(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const allSizes = Array.from(new Set(products.flatMap((p) => p.sizes)));

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All" || p.category === category) &&
      (occasion === "All" || p.occasion === occasion) &&
      (size === "All" || p.sizes.includes(size)) &&
      p.price <= maxPrice
  );

  function toggle(name: string) {
    setOpenMenu(openMenu === name ? "" : name);
  }

  function choose(setter: (v: string) => void, v: string) {
    setter(v);
    setOpenMenu("");
  }

  function isClothing(p: Product) {
    return p.category === "Top" || p.category === "Bottom";
  }

  function selectedSize(p: Product) {
    if (picked[p.id] !== undefined) return picked[p.id];
    if (p.sizes.length === 1) return p.sizes[0];
    if (profile && isClothing(p) && p.sizes.includes(profile.recommendedSize)) return profile.recommendedSize;
    return "";
  }

  function addToCart(p: Product) {
    const chosen = selectedSize(p);
    if (!chosen) {
      setMessage(`Please pick a size for ${p.name}`);
      return;
    }
    const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
    const found = cart.find((c) => c.productId === p.id && c.size === chosen);
    if (found) found.quantity += 1;
    else cart.push({ productId: p.id, size: chosen, quantity: 1 });
    localStorage.setItem("cart", JSON.stringify(cart));
    setMessage(`Added ${p.name} (${chosen}) to cart`);
  }

  return (
    <main className="mx-auto max-w-6xl p-4">
      <div className="mb-3 flex flex-wrap items-center gap-4">
        <div className="flex w-full items-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-1 sm:w-72">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4-4" />
          </svg>
          <input className="w-full bg-transparent text-sm outline-none" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Up to ₹{maxPrice}
          <input type="range" min={0} max={3000} step={100} className="w-36" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
        </label>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Menu label="Category" options={categories} value={category} open={openMenu === "category"} onToggle={() => toggle("category")} onChange={(v) => choose(setCategory, v)} />
        <Menu label="Occasion" options={occasions} value={occasion} open={openMenu === "occasion"} onToggle={() => toggle("occasion")} onChange={(v) => choose(setOccasion, v)} />
        <Menu label="Size" options={allSizes} value={size} open={openMenu === "size"} onToggle={() => toggle("size")} onChange={(v) => choose(setSize, v)} />
      </div>

      {!profile && (
        <Link href="/size-advisor" className="mb-4 block rounded-xl bg-pink-50 p-3 text-sm font-semibold text-pink-600">
          Not sure about your size? Find it in 10 seconds →
        </Link>
      )}

      {loading && <p>Loading products...</p>}
      {!loading && filtered.length === 0 && <p>No products match your filters.</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">
            <img src={p.image} alt={p.name} className="w-full" />
            <div className="space-y-2 p-3">
              <h2 className="font-semibold">{p.name}</h2>
              <p className="text-sm text-gray-500">{p.category} · {p.occasion}</p>
              <p className="font-bold">₹{p.price}</p>
              {profile && isClothing(p) && (
                p.sizes.includes(profile.recommendedSize) ? (
                  <p className="text-sm font-semibold text-green-700">
                    Your size: {profile.recommendedSize} · {profile.confidence}% fit
                  </p>
                ) : (
                  <p className="text-sm text-orange-600">Not available in your size ({profile.recommendedSize})</p>
                )
              )}
              {p.sizes.length > 1 && (
                <div className="flex flex-wrap gap-1">
                  {p.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setPicked({ ...picked, [p.id]: s })}
                      className={`h-9 min-w-9 rounded-full border px-2 text-xs font-bold ${
                        selectedSize(p) === s
                          ? "border-pink-600 bg-pink-600 text-white"
                          : "border-gray-300 bg-white hover:border-pink-600 hover:text-pink-600"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <button className="w-full rounded-full border border-pink-600 p-2 font-semibold text-pink-600 hover:bg-pink-600 hover:text-white" onClick={() => addToCart(p)}>
                Add to cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {message && <p className="fixed bottom-4 right-4 rounded bg-green-700 p-3 text-white">{message}</p>}
    </main>
  );
}