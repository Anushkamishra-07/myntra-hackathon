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
const box = "rounded border p-2 bg-background";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [occasion, setOccasion] = useState("All");
  const [size, setSize] = useState("All");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: Product[]) => setProducts(data))
      .catch(() => setMessage("Could not load products"))
      .finally(() => setLoading(false));
  }, []);

  const allSizes = Array.from(new Set(products.flatMap((p) => p.sizes)));

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All" || p.category === category) &&
      (occasion === "All" || p.occasion === occasion) &&
      (size === "All" || p.sizes.includes(size)) &&
      p.price <= maxPrice
  );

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
      <h1 className="mb-4 text-3xl font-bold">Outfit Store</h1>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input className={box} placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={box} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={box} value={occasion} onChange={(e) => setOccasion(e.target.value)}>
          <option value="All">All occasions</option>
          {occasions.map((o) => <option key={o}>{o}</option>)}
        </select>
        <select className={box} value={size} onChange={(e) => setSize(e.target.value)}>
          <option value="All">All sizes</option>
          {allSizes.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="text-sm">
          Up to ₹{maxPrice}
          <input type="range" min={0} max={3000} step={100} className="w-full" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
        </label>
      </div>

      {loading && <p>Loading products...</p>}
      {!loading && filtered.length === 0 && <p>No products match your filters.</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-lg border bg-white">
            <img src={p.image} alt={p.name} className="w-full" />
            <div className="space-y-2 p-3">
              <h2 className="font-semibold">{p.name}</h2>
              <p className="text-sm text-gray-500">{p.category} · {p.occasion}</p>
              <p className="font-bold">₹{p.price}</p>
              {p.sizes.length > 1 && (
                <select className={`${box} w-full`} value={picked[p.id] || ""} onChange={(e) => setPicked({ ...picked, [p.id]: e.target.value })}>
                  <option value="">Select size</option>
                  {p.sizes.map((s) => <option key={s}>{s}</option>)}
                </select>
              )}
              <button className="w-full rounded border border-pink-600 bg-white p-2 font-semibold text-pink-600 hover:bg-pink-600 hover:text-white" onClick={() => addToCart(p)}>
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