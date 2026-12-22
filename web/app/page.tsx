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

type CartItem = {
  productId: number;
  size: string;
  quantity: number;
};

type SizeProfile = {
  recommendedSize: string;
  confidence: number;
};

const categories = ["Top", "Bottom", "Footwear", "Accessory"];
const occasions = ["Casual", "Ethnic", "Party", "Office"];

function Menu({
  label,
  options,
  value,
  open,
  onToggle,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  open: boolean;
  onToggle: () => void;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`rounded-full border px-5 py-2 text-sm font-semibold ${
          value !== "All" || open
            ? "border-pink-600 bg-pink-50 text-pink-600"
            : "border-gray-300 bg-white"
        }`}
      >
        {value !== "All" ? `${label}: ${value}` : label} {open ? "▴" : "▾"}
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-2 w-44 space-y-1 rounded-2xl border border-pink-100 bg-white p-3 shadow-xl">
          {["All", ...options].map((o) => (
            <button
              key={o}
              onClick={() => onChange(o)}
              className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold ${
                value === o
                  ? "bg-pink-600 text-white"
                  : "hover:bg-pink-50 hover:text-pink-600"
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

  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState<SizeProfile | null>(null);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [popupSize, setPopupSize] = useState("");

  // Load products
  useEffect(() => {
    fetch("/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Product loading failed");
        return res.json();
      })
      .then((data: Product[]) => setProducts(data))
      .catch(() => setMessage("Could not load products"))
      .finally(() => setLoading(false));
  }, []);

  // Load size profile
  useEffect(() => {
    try {
      const saved = localStorage.getItem("userSizeProfile");
      if (saved) setProfile(JSON.parse(saved));
    } catch {
      setProfile(null);
    }
  }, []);

  // Message disappears automatically
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  // Close popup using Escape key
  useEffect(() => {
    if (!selectedProduct) return;

    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedProduct(null);
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [selectedProduct]);

  const allSizes = Array.from(
    new Set(products.flatMap((p) => p.sizes))
  );

  // Product filters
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

  function choose(
    setter: (v: string) => void,
    value: string
  ) {
    setter(value);
    setOpenMenu("");
  }

  function isClothing(p: Product) {
    return p.category === "Top" || p.category === "Bottom";
  }

  // Open product quick-view popup
  function openProduct(p: Product) {
    setSelectedProduct(p);

    if (p.sizes.length === 1) {
      setPopupSize(p.sizes[0]);
    } else if (
      profile &&
      isClothing(p) &&
      p.sizes.includes(profile.recommendedSize)
    ) {
      setPopupSize(profile.recommendedSize);
    } else {
      setPopupSize("");
    }
  }

  // Add product to cart
  function addToCart(p: Product) {
    if (!popupSize) {
      setMessage("Please select a size first!");
      return;
    }

    try {
      const cart: CartItem[] = JSON.parse(
        localStorage.getItem("cart") || "[]"
      );

      const found = cart.find(
        (item) =>
          item.productId === p.id &&
          item.size === popupSize
      );

      if (found) {
        found.quantity += 1;
      } else {
        cart.push({
          productId: p.id,
          size: popupSize,
          quantity: 1,
        });
      }

      localStorage.setItem("cart", JSON.stringify(cart));

      setMessage(`${p.name} added to cart!`);
      setSelectedProduct(null);
    } catch {
      setMessage("Could not update cart");
    }
  }

  return (
    <main className="mx-auto max-w-6xl p-4">

      {/* SEARCH AND PRICE FILTER */}

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex w-full items-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-2 sm:w-72">
          <span>⌕</span>
          <input
            className="w-full bg-transparent text-sm outline-none"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-semibold">
          Up to ₹{maxPrice}
          <input
            type="range"
            min={0}
            max={3000}
            step={100}
            className="w-36 accent-pink-600"
            value={maxPrice}
            onChange={(e) =>
              setMaxPrice(Number(e.target.value))
            }
          />
        </label>
      </div>

      {/* FILTER MENUS */}

      <div className="mb-6 flex flex-wrap gap-2">
        <Menu
          label="Category"
          options={categories}
          value={category}
          open={openMenu === "category"}
          onToggle={() => toggle("category")}
          onChange={(v) => choose(setCategory, v)}
        />

        <Menu
          label="Occasion"
          options={occasions}
          value={occasion}
          open={openMenu === "occasion"}
          onToggle={() => toggle("occasion")}
          onChange={(v) => choose(setOccasion, v)}
        />

        <Menu
          label="Size"
          options={allSizes}
          value={size}
          open={openMenu === "size"}
          onToggle={() => toggle("size")}
          onChange={(v) => choose(setSize, v)}
        />
      </div>

      {!profile && (
        <Link
          href="/size-advisor"
          className="mb-5 block rounded-xl bg-pink-50 p-3 text-sm font-semibold text-pink-600"
        >
          Not sure about your size? Find it in 10 seconds →
        </Link>
      )}

      {loading && <p>Loading products...</p>}

      {!loading && filtered.length === 0 && (
        <p>No products match your filters.</p>
      )}

      {/* PRODUCT GRID */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
          >
            <button
              onClick={() => openProduct(p)}
              className="block w-full cursor-pointer"
            >
              <img
                src={p.image}
                alt={p.name}
                className="h-64 w-full object-cover"
              />
            </button>

            <div className="space-y-2 p-3">
              <button
                onClick={() => openProduct(p)}
                className="text-left font-semibold hover:text-pink-600"
              >
                {p.name}
              </button>

              <p className="text-sm text-gray-500">
                {p.category} · {p.occasion}
              </p>

              <p className="font-bold">₹{p.price}</p>

              {profile && isClothing(p) && (
                <p className="text-sm font-semibold text-green-700">
                  Your size: {profile.recommendedSize} ·{" "}
                  {profile.confidence}% fit
                </p>
              )}

              <button
                onClick={() => openProduct(p)}
                className="w-full rounded-full border border-pink-600 p-2 font-semibold text-pink-600 transition hover:bg-pink-600 hover:text-white"
              >
                View Product
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* AMAZON STYLE PRODUCT QUICK VIEW */}

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* CLOSE BUTTON */}

            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl font-bold shadow-md hover:bg-pink-50"
            >
              ×
            </button>

            <div className="grid md:grid-cols-2">

              {/* PRODUCT IMAGE */}

              <div className="flex min-h-[350px] items-center justify-center bg-pink-50 p-5">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="max-h-[550px] w-full rounded-2xl object-contain"
                />
              </div>

              {/* PRODUCT DETAILS */}

              <div className="flex flex-col justify-center p-6 sm:p-9">

                <p className="text-sm font-semibold uppercase tracking-wider text-pink-600">
                  {selectedProduct.category} ·{" "}
                  {selectedProduct.occasion}
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
                  {selectedProduct.name}
                </h2>

                <p className="mt-4 text-2xl font-bold">
                  ₹{selectedProduct.price}
                </p>

                <div className="my-5 border-t border-gray-200" />

                {/* SIZE ADVISOR */}

                {profile && isClothing(selectedProduct) && (
                  <div className="mb-5 rounded-xl bg-green-50 p-4">
                    <p className="font-bold text-green-800">
                      Your recommended size:{" "}
                      {profile.recommendedSize}
                    </p>

                    <p className="mt-1 text-sm text-green-700">
                      Fit Confidence: {profile.confidence}%
                    </p>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-green-200">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, profile.confidence)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {!profile && isClothing(selectedProduct) && (
                  <Link
                    href="/size-advisor"
                    className="mb-5 text-sm font-semibold text-pink-600 hover:underline"
                  >
                    Find your recommended size →
                  </Link>
                )}

                {/* SIZE SELECTION */}

                <h3 className="mb-3 font-bold">
                  Select Size
                </h3>

                <div className="flex flex-wrap gap-3">
                  {selectedProduct.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setPopupSize(s)}
                      className={`h-12 min-w-12 rounded-full border-2 px-3 text-sm font-bold transition ${
                        popupSize === s
                          ? "border-pink-600 bg-pink-600 text-white"
                          : "border-gray-300 hover:border-pink-600 hover:text-pink-600"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {popupSize && (
                  <p className="mt-3 text-sm font-semibold text-green-700">
                    Selected size: {popupSize}
                  </p>
                )}

                {/* ADD TO CART */}

                <button
                  onClick={() => addToCart(selectedProduct)}
                  className="mt-8 w-full rounded-full bg-pink-600 py-4 font-bold text-white transition hover:bg-pink-700"
                >
                  Add to Cart
                </button>

                <p className="mt-4 text-center text-xs text-gray-500">
                  Choose your size carefully before adding to cart.
                </p>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="fixed bottom-5 right-5 z-[60] rounded-xl bg-green-700 px-5 py-3 font-semibold text-white shadow-xl">
          {message}
        </div>
      )}

    </main>
  );
}