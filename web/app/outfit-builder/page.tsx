
"use client";

import { useEffect, useState } from "react";
import productsData from "../../data/products.json";

type Product = {
  id: number;
  name: string;
  category: "Top" | "Bottom" | "Footwear" | "Accessory";
  occasion: string;
  price: number;
  sizes: string[];
  image: string;
};

type SavedOutfit = {
  id: string;
  name: string;
  itemIds: number[];
  totalPrice: number;
  createdAt: string;
};

const products = productsData as Product[];

export default function OutfitBuilder() {
  const [top, setTop] = useState("");
  const [bottom, setBottom] = useState("");
  const [third, setThird] = useState("");
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [message, setMessage] = useState("");

  const tops = products.filter(p => p.category === "Top");
  const bottoms = products.filter(p => p.category === "Bottom");
  const extras = products.filter(
    p => p.category === "Footwear" || p.category === "Accessory"
  );

  useEffect(() => {
    const stored = localStorage.getItem("savedOutfits");

    if (stored) {
      try {
        setSavedOutfits(JSON.parse(stored));
      } catch {
        setSavedOutfits([]);
      }
    }

    const params = new URLSearchParams(window.location.search);
    const sharedItems = params.get("items");

    if (sharedItems) {
      const ids = sharedItems.split(",").map(Number);
      const selectedTop = tops.find(p => ids.includes(p.id));
      const selectedBottom = bottoms.find(p => ids.includes(p.id));
      const selectedExtra = extras.find(p => ids.includes(p.id));

      if (selectedTop) setTop(String(selectedTop.id));
      if (selectedBottom) setBottom(String(selectedBottom.id));
      if (selectedExtra) setThird(String(selectedExtra.id));
    }
  }, []);

  const selectedProducts = [
    products.find(p => p.id === Number(top)),
    products.find(p => p.id === Number(bottom)),
    products.find(p => p.id === Number(third)),
  ].filter((p): p is Product => Boolean(p));

  const totalPrice = selectedProducts.reduce(
    (total, product) => total + product.price,
    0
  );

  const ready = Boolean(top && bottom && third);

  function saveOutfit() {
    if (!ready) {
      setMessage("Please select all three outfit items!");
      return;
    }

    const outfit: SavedOutfit = {
      id: Date.now().toString(),
      name: selectedProducts.map(p => p.name).join(" + "),
      itemIds: [Number(top), Number(bottom), Number(third)],
      totalPrice,
      createdAt: new Date().toISOString(),
    };

    const updated = [...savedOutfits, outfit];

    setSavedOutfits(updated);
    localStorage.setItem("savedOutfits", JSON.stringify(updated));
    setMessage("Your outfit has been saved!");
  }

  async function copyShareLink() {
    if (!ready) {
      setMessage("Select all three items first!");
      return;
    }

    const ids = [top, bottom, third].join(",");
    const link = `${window.location.origin}/outfit-builder?items=${ids}`;

    try {
      await navigator.clipboard.writeText(link);
      setMessage("Share link copied successfully!");
    } catch {
      setMessage("Could not copy the link. Please try again.");
    }
  }

  return (
    <main className="min-h-screen bg-[#fff7fa] px-4 py-8 text-gray-800 sm:px-8">
      <div className="mx-auto max-w-6xl">

        <header className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold tracking-widest text-pink-600">
            MYNTRA LOOKBOOK
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Create Your Own Look
          </h1>
          <p className="mt-3 text-gray-600">
            Mix, match and create an outfit that matches your style.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-3">

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-bold">1. Choose a Top</h2>
            <select
              value={top}
              onChange={e => {
                setTop(e.target.value);
                setMessage("");
              }}
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select a Top</option>
              {tops.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} - ₹{p.price}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-bold">2. Choose a Bottom</h2>
            <select
              value={bottom}
              onChange={e => {
                setBottom(e.target.value);
                setMessage("");
              }}
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select a Bottom</option>
              {bottoms.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} - ₹{p.price}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-bold">
              3. Choose Footwear / Accessory
            </h2>
            <select
              value={third}
              onChange={e => {
                setThird(e.target.value);
                setMessage("");
              }}
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select Footwear / Accessory</option>
              {extras.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} - ₹{p.price}
                </option>
              ))}
            </select>
          </div>
        </div>

        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-bold">Your Outfit Preview</h2>

          {selectedProducts.length === 0 ? (
            <p className="text-gray-500">
              Select your products to see your outfit here.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {selectedProducts.map(p => (
                <div key={p.id} className="overflow-hidden rounded-xl border">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-56 w-full object-cover"
                  />
                  <div className="p-3">
                    <h3 className="font-semibold">{p.name}</h3>
                    <p className="mt-1 text-pink-600">₹{p.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 border-t pt-5">
            <p className="text-xl font-bold">
              Total Outfit Price:{" "}
              <span className="text-pink-600">₹{totalPrice}</span>
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={saveOutfit}
                disabled={!ready}
                className="rounded-lg bg-pink-600 px-6 py-3 font-semibold text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save Outfit
              </button>

              <button
                onClick={copyShareLink}
                disabled={!ready}
                className="rounded-lg border border-pink-600 px-6 py-3 font-semibold text-pink-600 hover:bg-pink-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Copy Share Link
              </button>
            </div>

            {message && (
              <p className="mt-4 text-sm font-medium text-pink-700">
                {message}
              </p>
            )}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-bold">Your Saved Outfits</h2>

          {savedOutfits.length === 0 ? (
            <p className="rounded-xl bg-white p-5 text-gray-500">
              No saved outfits yet. Create your first look!
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {savedOutfits.map(outfit => (
                <div
                  key={outfit.id}
                  className="rounded-xl bg-white p-5 shadow-sm"
                >
                  <h3 className="font-bold">{outfit.name}</h3>
                  <p className="mt-2 text-pink-600">
                    Total: ₹{outfit.totalPrice}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Saved: {new Date(outfit.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
