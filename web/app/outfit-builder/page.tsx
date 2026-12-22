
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
type CartItem = {
  productId: number;
  size: string;
  quantity: number;
};

const products = productsData as Product[];

function ProductCard({
  product,
  selected,
  onClick,
}: {
  product: Product;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group overflow-hidden rounded-2xl border-2 bg-white text-left transition duration-200 hover:-translate-y-1 hover:shadow-lg ${
        selected
          ? "border-[#9f2448] shadow-md ring-2 ring-[#9f2448]/10"
          : "border-transparent shadow-sm hover:border-[#e9c5cf]"
      }`}
    >
      <div className="relative h-44 overflow-hidden bg-[#f6f0ed] sm:h-52">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
        {selected && (
          <span className="absolute right-3 top-3 rounded-full bg-[#9f2448] px-3 py-1 text-xs font-bold text-white">
            ✓ Selected
          </span>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <p className="font-semibold text-[#33242a]">{product.name}</p>
        <p className="mt-1 text-sm text-gray-500">{product.occasion}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-bold text-[#9f2448]">
            ₹{product.price}
          </span>
          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              selected
                ? "bg-[#9f2448] text-white"
                : "bg-[#f7e9ed] text-[#9f2448]"
            }`}
          >
            {selected ? "Added" : "Select +"}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function OutfitBuilder() {
  const [selectedTops, setSelectedTops] = useState<number[]>([]);
  const [selectedBottoms, setSelectedBottoms] = useState<number[]>([]);
  const [footwear, setFootwear] = useState("");
  const [selectedAccessories, setSelectedAccessories] = useState<number[]>([]);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");

  const tops = products.filter(p => p.category === "Top");
  const bottoms = products.filter(p => p.category === "Bottom");
  const footwearProducts = products.filter(p => p.category === "Footwear");
  const accessories = products.filter(p => p.category === "Accessory");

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

      setSelectedTops(tops.filter(p => ids.includes(p.id)).map(p => p.id));
      setSelectedBottoms(bottoms.filter(p => ids.includes(p.id)).map(p => p.id));

      const sharedFootwear = footwearProducts.find(p => ids.includes(p.id));
      if (sharedFootwear) setFootwear(String(sharedFootwear.id));

      setSelectedAccessories(
        accessories.filter(p => ids.includes(p.id)).map(p => p.id)
      );
    }
  }, []);

  const selectedProducts = products.filter(p =>
    [
      ...selectedTops,
      ...selectedBottoms,
      ...(footwear ? [Number(footwear)] : []),
      ...selectedAccessories,
    ].includes(p.id)
  );

  const totalPrice = selectedProducts.reduce(
    (total, product) => total + product.price,
    0
  );

  const ready =
    selectedTops.length > 0 &&
    selectedBottoms.length > 0 &&
    Boolean(footwear);

  function toggleItem(
    id: number,
    selected: number[],
    setSelected: (value: number[]) => void
  ) {
    setSelected(
      selected.includes(id)
        ? selected.filter(item => item !== id)
        : [...selected, id]
    );
    setMessage("");
  }

  function removeItem(id: number) {
    setSelectedTops(prev => prev.filter(item => item !== id));
    setSelectedBottoms(prev => prev.filter(item => item !== id));
    setSelectedAccessories(prev => prev.filter(item => item !== id));

    if (Number(footwear) === id) setFootwear("");

    setMessage("");
  }

  function saveOutfit() {
    if (!ready) {
      setMessage("Please select at least one top, one bottom and footwear!");
      return;
    }

    const itemIds = selectedProducts.map(p => p.id);

    const outfit: SavedOutfit = {
      id: Date.now().toString(),
      name: selectedProducts.map(p => p.name).join(" + "),
      itemIds,
      totalPrice,
      createdAt: new Date().toISOString(),
    };

    const updated = [...savedOutfits, outfit];

    setSavedOutfits(updated);
    localStorage.setItem("savedOutfits", JSON.stringify(updated));
    setMessage("Your outfit has been saved successfully!");
  }
  function addCompleteLookToCart() {
  if (!ready) {
    setMessage("Select at least one top, one bottom and footwear first!");
    return;
  }

  const missingSize = selectedProducts.find(p => !selectedSizes[p.id]);

  if (missingSize) {
    setMessage(`Please select a size for ${missingSize.name}.`);
    return;
  }

  let existingCart: CartItem[] = [];

  try {
    const storedCart = localStorage.getItem("cart");
    existingCart = storedCart ? JSON.parse(storedCart) : [];
    if (!Array.isArray(existingCart)) existingCart = [];
  } catch {
    existingCart = [];
  }

  const updatedCart = [...existingCart];

  selectedProducts.forEach(p => {
    const size = selectedSizes[p.id];
    const existingItem = updatedCart.find(
      item => item.productId === p.id && item.size === size
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      updatedCart.push({
        productId: p.id,
        size,
        quantity: 1
      });
    }
  });

  localStorage.setItem("cart", JSON.stringify(updatedCart));
  setMessage("Your complete look has been added to your cart!");
}

  async function copyShareLink() {
    if (!ready) {
      setMessage("Select at least one top, one bottom and footwear first!");
      return;
    }

    const ids = selectedProducts.map(p => p.id).join(",");
    const link = `${window.location.origin}/outfit-builder?items=${ids}`;

    try {
      await navigator.clipboard.writeText(link);
      setMessage("Share link copied successfully!");
    } catch {
      setMessage("Could not copy the link. Please try again.");
    }
  }

  function loadOutfit(outfit: SavedOutfit) {
    setSelectedTops(
      tops.filter(p => outfit.itemIds.includes(p.id)).map(p => p.id)
    );
    setSelectedBottoms(
      bottoms.filter(p => outfit.itemIds.includes(p.id)).map(p => p.id)
    );

    const savedFootwear = footwearProducts.find(p =>
      outfit.itemIds.includes(p.id)
    );

    setFootwear(savedFootwear ? String(savedFootwear.id) : "");

    setSelectedAccessories(
      accessories.filter(p => outfit.itemIds.includes(p.id)).map(p => p.id)
    );

    setMessage("Saved outfit loaded!");
    window.scrollTo({ top: 0, behavior: "smooth" });
   }
   function deleteOutfit(id: string) {
  const updated = savedOutfits.filter(outfit => outfit.id !== id);

  setSavedOutfits(updated);
  localStorage.setItem("savedOutfits", JSON.stringify(updated));
  setMessage("Outfit removed from your lookbook.");
}

  function renderProducts(
    items: Product[],
    selected: number[],
    setSelected: (value: number[]) => void
  ) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map(p => (
          <ProductCard
            key={p.id}
            product={p}
            selected={selected.includes(p.id)}
            onClick={() => toggleItem(p.id, selected, setSelected)}
          />
        ))}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf5f2] px-4 py-8 text-[#33242a] sm:px-8">
      <div className="mx-auto max-w-7xl">

        
<header className="relative mb-10 overflow-hidden rounded-[2rem] border border-[#f0dce0] bg-gradient-to-br from-[#fff5f3] via-[#f9e8eb] to-[#f3dce2] px-6 py-14 text-center shadow-sm sm:py-20">
  <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-[#a76b7b]">
    PIXEL & PATTERN · STYLE STUDIO
  </p>

  <h1 className="text-4xl font-extrabold tracking-tight text-[#593d49] sm:text-6xl">
    Create Your Own Look<span className="text-[#c27f91]">.</span>
  </h1>

  <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#886b76] sm:text-base">
    Your style, your rules. Mix your favourites and put together
    a look that feels like you.
  </p>

  <div className="mt-7 flex flex-wrap justify-center gap-3">
    <span className="rounded-full bg-white/80 px-5 py-2 text-xs font-semibold text-[#956172] shadow-sm">
      ✦ Mix & Match
    </span>
    <span className="rounded-full bg-white/80 px-5 py-2 text-xs font-semibold text-[#956172] shadow-sm">
      ♡ Made by You
    </span>
  </div>
</header>

    
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#a04461]">
              YOUR STYLE JOURNEY
            </p>
            <h2 className="mt-1 text-2xl font-bold">Build your outfit</h2>
          </div>
          <span className="rounded-full bg-[#f0dce2] px-4 py-2 text-sm font-semibold text-[#8d2949]">
            {selectedProducts.length} items selected
          </span>
        </div>

        <div className="space-y-8">

          <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5">
              <p className="text-xs font-bold tracking-widest text-[#a04461]">
                STEP 01
              </p>
              <h2 className="mt-1 text-xl font-bold">Choose Your Tops</h2>
              <p className="mt-1 text-sm text-gray-500">
                Select multiple tops to create your own layers.
              </p>
            </div>
            {renderProducts(tops, selectedTops, setSelectedTops)}
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5">
              <p className="text-xs font-bold tracking-widest text-[#a04461]">
                STEP 02
              </p>
              <h2 className="mt-1 text-xl font-bold">Choose Your Bottoms</h2>
              <p className="mt-1 text-sm text-gray-500">
                Pick the bottoms that complete your look.
              </p>
            </div>
            {renderProducts(bottoms, selectedBottoms, setSelectedBottoms)}
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5">
              <p className="text-xs font-bold tracking-widest text-[#a04461]">
                STEP 03
              </p>
              <h2 className="mt-1 text-xl font-bold">Choose Your Footwear</h2>
              <p className="mt-1 text-sm text-gray-500">
                Select one pair to complete your outfit.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {footwearProducts.map(p => (
                <ProductCard
                  key={p.id}
                  product={p}
                  selected={footwear === String(p.id)}
                  onClick={() => {
                    setFootwear(footwear === String(p.id) ? "" : String(p.id));
                    setMessage("");
                  }}
                />
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5">
              <p className="text-xs font-bold tracking-widest text-[#a04461]">
                STEP 04
              </p>
              <h2 className="mt-1 text-xl font-bold">Add Your Accessories</h2>
              <p className="mt-1 text-sm text-gray-500">
                Add the finishing touches to your look.
              </p>
            </div>
            {renderProducts(
              accessories,
              selectedAccessories,
              setSelectedAccessories
            )}
          </section>

        </div>

         
<section className="mt-10 overflow-hidden rounded-[2rem] border border-[#f0dce0] bg-white shadow-sm">

  <div className="bg-gradient-to-r from-[#fff0f2] to-[#f8e5e9] px-6 py-8 sm:px-9">
    <p className="text-xs font-bold tracking-[0.2em] text-[#ad7181]">
      YOUR PERSONAL LOOKBOOK
    </p>
    <h2 className="mt-2 text-3xl font-extrabold text-[#593d49]">
      The Look You've Created ♡
    </h2>
    <p className="mt-2 text-sm text-[#987782]">
      Every little detail makes it yours.
    </p>

    <div className="mt-6 h-2 overflow-hidden rounded-full bg-white">
      <div
        className="h-full rounded-full bg-[#c27f91] transition-all duration-300"
        style={{
          width: `${Math.min(
            100,
            ((selectedTops.length > 0 ? 1 : 0) +
              (selectedBottoms.length > 0 ? 1 : 0) +
              (footwear ? 1 : 0) +
              (selectedAccessories.length > 0 ? 1 : 0)) / 4 * 100
          )}%`
        }}
      />
    </div>
    <p className="mt-2 text-xs text-[#987782]">
      {ready ? "Your outfit essentials are complete!" : "Keep styling — your look is coming together!"}
    </p>
  </div>

  <div className="p-5 sm:p-8">
    {selectedProducts.length === 0 ? (
      <div className="rounded-2xl border-2 border-dashed border-[#ead1d8] bg-[#fff9f8] px-4 py-14 text-center">
        <p className="text-4xl text-[#c27f91]">♡</p>
        <h3 className="mt-3 text-lg font-bold text-[#593d49]">
          Your look starts here
        </h3>
        <p className="mt-2 text-sm text-[#987782]">
          Pick your favourite pieces above and watch your outfit come together.
        </p>
      </div>
    ) : (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {selectedProducts.map(p => (
          <div
            key={p.id}
            className="overflow-hidden rounded-2xl border border-[#f0e1e4] bg-[#fffaf9] transition hover:-translate-y-1 hover:shadow-md"
          >
            <img
              src={p.image}
              alt={p.name}
              className="h-40 w-full bg-[#f6eeee] object-contain sm:h-48"
            />
            <div className="p-3">
              <h3 className="text-sm font-bold text-[#593d49]">{p.name}</h3>
                   <label className="mt-2 block text-xs font-semibold text-[#987782]">
  Select size
  <select
    value={selectedSizes[p.id] || ""}
    onChange={(e) =>
      setSelectedSizes(prev => ({ ...prev, [p.id]: e.target.value }))
    }
    className="mt-1 w-full rounded-lg border border-[#ead1d8] bg-white px-3 py-2 text-sm text-[#593d49]"
  >
    <option value="">Choose size</option>
    {p.sizes.map(size => (
      <option key={size} value={size}>{size}</option>
    ))}
  </select>
</label>
              <p className="mt-1 font-semibold text-[#b16d82]">₹{p.price}</p>
              <button
                onClick={() => removeItem(p.id)}
                className="mt-3 text-xs font-semibold text-[#ad7181] hover:text-red-600"
              >
                Remove item ×
              </button>
            </div>
          </div>
        ))}
      </div>
    )}

    <div className="mt-7 rounded-3xl bg-[#fff2f3] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#987782]">
            Your total look
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#593d49]">
            ₹{totalPrice.toLocaleString("en-IN")}
          </p>
        </div>
        <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#ad7181]">
          {selectedProducts.length} pieces
        </span>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={saveOutfit}
          disabled={!ready}
          className="rounded-full bg-[#b9798b] px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#a46679] disabled:cursor-not-allowed disabled:opacity-40"
        >
          ♡ Save My Look
        </button>
        <button
         onClick={addCompleteLookToCart}
         disabled={!ready}
         className="rounded-full bg-[#593d49] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#765260] disabled:cursor-not-allowed disabled:opacity-50"
        >
         Add Complete Look to Cart
        </button>

        <button
          onClick={copyShareLink}
          disabled={!ready}
          className="rounded-full border border-[#c58a99] bg-white px-7 py-3 text-sm font-bold text-[#986071] transition hover:bg-[#fae6eb] disabled:cursor-not-allowed disabled:opacity-40"
        >
          ↗ Share My Look
        </button>
      </div>

      {!ready && (
        <p className="mt-3 text-xs text-[#987782]">
          Select at least one top, one bottom and footwear to save or share.
        </p>
      )}

      {message && (
        <p role="status" className="mt-4 text-sm font-semibold text-[#986071]">
          {message}
        </p>
      )}
    </div>
  </div>
</section>

         
<section className="mt-12">
  <div className="mb-6">
    <p className="text-xs font-bold tracking-[0.22em] text-[#ad7181]">
      YOUR LITTLE COLLECTION
    </p>
    <h2 className="mt-2 text-3xl font-extrabold text-[#593d49]">
      Saved Looks <span className="text-[#c27f91]">♡</span>
    </h2>
    <p className="mt-2 text-sm text-[#987782]">
      All your favourite combinations, saved in one place.
    </p>
  </div>

  {savedOutfits.length === 0 ? (
    <div className="rounded-[2rem] border border-[#f0dce0] bg-gradient-to-br from-[#fff8f7] to-[#f9e9ed] px-5 py-14 text-center">
      <p className="text-5xl text-[#c27f91]">♡</p>
      <h3 className="mt-4 text-xl font-bold text-[#593d49]">
        Your lookbook is waiting!
      </h3>
      <p className="mt-2 text-sm text-[#987782]">
        Create a look you love and save it here.
      </p>
    </div>
  ) : (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {savedOutfits.map(outfit => {
        const outfitProducts = products.filter(p =>
          outfit.itemIds.includes(p.id)
        );

        return (
          <div
            key={outfit.id}
            className="group overflow-hidden rounded-[1.7rem] border border-[#f0dce0] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="grid grid-cols-3 gap-1 bg-[#f8e9ec] p-2">
              {outfitProducts.slice(0, 3).map(p => (
                <img
                  key={p.id}
                  src={p.image}
                  alt={p.name}
                  className="h-28 w-full rounded-xl object-contain sm:h-36"
                />
              ))}
            </div>

            <div className="p-5">
              <p className="text-xs font-semibold tracking-wider text-[#b17a88]">
                YOUR SAVED LOOK
              </p>

              <h3 className="mt-2 line-clamp-2 font-bold text-[#593d49]">
                {outfit.name}
              </h3>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-lg font-extrabold text-[#a9667b]">
                  ₹{outfit.totalPrice.toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-[#987782]">
                  {outfitProducts.length} pieces
                </span>
              </div>

              <p className="mt-3 text-xs text-gray-400">
                Saved on {new Date(outfit.createdAt).toLocaleDateString()}
              </p>

              <button
                onClick={() => loadOutfit(outfit)}
                className="mt-5 w-full rounded-full bg-[#f8e9ed] px-4 py-3 text-sm font-bold text-[#956071] transition hover:bg-[#efd5dd]"
              >
                Recreate This Look ↗
              </button>
              <button
              onClick={() => deleteOutfit(outfit.id)}
              className="mt-2 w-full rounded-full border border-[#efd5dd] px-4 py-2.5 text-sm font-semibold text-[#ad7181] transition hover:bg-[#fff0f2] hover:text-red-600"
             >
              Remove Look ×
             </button>
              

            </div>
          </div>
        );
      })}
    </div>
  )}
</section>


        <footer className="mt-12 border-t border-[#eadde0] py-6 text-center text-xs text-gray-500">
          PIXEL & PATTERN · Style is yours to create.
        </footer>

      </div>
    </main>
  );
}

