"use client";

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

const categories = ["Top", "Bottom", "Footwear", "Accessory"];
const occasions = ["Casual", "Ethnic", "Party", "Office"];

function Menu({ label, options, value, open, onToggle, onChange }: { label: string; options: string[]; value: string; open: boolean; onToggle: () => void; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <button onClick={onToggle} className="rounded-full border border-gray-300 bg-white px-4 py-1 text-sm font-semibold">
        {value === "All" ? label : value} ▾
      </button>
      {open && (
        <div className="absolute left-0 z-20 mt-1 w-40 rounded-xl border border-gray-300 bg-white py-1 shadow-lg">
          {["All", ...options].map((o) => (
            <button
              key={o}
              onClick={() => onChange(o)}
              className={`block w-full px-4 py-1 text-left text-sm hover:text-pink-600 ${value === o ? "font-bold text-pink-600" : ""}`}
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

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: Product[]) => setProducts(data))
      .catch(() => setMessage("Could not load products"))
      .finally(() => setLoading(false));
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

  function addToCart(p: Product) {
    const chosen = picked[p.id] || (p.sizes.length === 1 ? p.sizes[0] : "");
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
              {p.sizes.length > 1 && (
                <select className="w-full rounded-full border border-gray-300 bg-white px-4 py-2" value={picked[p.id] || ""} onChange={(e) => setPicked({ ...picked, [p.id]: e.target.value })}>
                  <option value="">Select size</option>
                  {p.sizes.map((s) => <option key={s}>{s}</option>)}
                </select>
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