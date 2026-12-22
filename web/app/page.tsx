"use client";

import { useState } from "react";
import products from "../data/products.json";

type Product = {
  id: number;
  name: string;
  category: string;
  occasion: string;
  price: number;
  sizes: string[];
  image: string;
};

const allProducts = products as Product[];

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [occasion, setOccasion] = useState("All");
  const [size, setSize] = useState("All");
  const [maxPrice, setMaxPrice] = useState(3000);

  const filtered = allProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All" || p.category === category) &&
      (occasion === "All" || p.occasion === occasion) &&
      (size === "All" || p.sizes.includes(size)) &&
      p.price <= maxPrice,
  );

  return (
    <main className="mx-auto max-w-6xl p-4">
      <h1 className="mb-4 text-3xl font-bold">Outfit Store</h1>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        <input
          className="rounded border p-2"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="rounded border p-2"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {["All", "Top", "Bottom", "Footwear", "Accessory"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          className="rounded border p-2"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
        >
          {["All", "Casual", "Ethnic", "Party", "Office"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <select
          className="rounded border p-2"
          value={size}
          onChange={(e) => setSize(e.target.value)}
        >
          {["All", "S", "M", "L", "XL"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label className="text-sm">
          Up to ₹{maxPrice}
          <input
            type="range"
            min={300}
            max={3000}
            step={100}
            className="w-full"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {filtered.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-lg border">
            <img src={p.image} alt={p.name} className="w-full" />
            <div className="p-3">
              <h2 className="font-semibold">{p.name}</h2>
              <p className="text-sm text-gray-500">
                {p.category} · {p.occasion}
              </p>
              <p className="font-bold">₹{p.price}</p>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && <p>No products match your filters.</p>}
    </main>
  );
}
