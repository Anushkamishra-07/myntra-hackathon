
"use client";

import { useEffect, useState } from "react";
import productsData from "../../data/products.json";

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

const products = productsData as Product[];

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
  const loadCart = () => {
    const savedCart = localStorage.getItem("cart");
    setCart(savedCart ? JSON.parse(savedCart) : []);
    setLoaded(true);
  };

  loadCart();

  window.addEventListener("cartUpdated", loadCart);

  return () => {
    window.removeEventListener("cartUpdated", loadCart);
  };
}, []);

const updateQuantity = (productId: number, size: string, change: number) => {
  const updatedCart = cart
    .map(item =>
      item.productId === productId && item.size === size
        ? { ...item, quantity: Math.max(0, item.quantity + change) }
        : item
    )
    .filter(item => item.quantity > 0);

  setCart(updatedCart);
  localStorage.setItem("cart", JSON.stringify(updatedCart));
};

 const removeItem = (productId: number, size: string) => {
  const updatedCart = cart.filter(
    item => !(item.productId === productId && item.size === size)
  );

  setCart(updatedCart);
  localStorage.setItem("cart", JSON.stringify(updatedCart));
};

  const cartProducts = cart.map(item => ({
    ...item,
    product: products.find(p => p.id === item.productId)
  })).filter(item => item.product);

  const total = cartProducts.reduce(
    (sum, item) => sum + item.product!.price * item.quantity,
    0
  );

  if (!loaded) return null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold tracking-[0.25em] text-pink-500">
          PIXEL & PATTERN
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-gray-900">
          Your Shopping Bag
        </h1>
        <p className="mt-2 text-gray-500">
          Your favourite pieces, all in one place.
        </p>
      </div>

      {cartProducts.length === 0 ? (
  <div className="mx-auto max-w-2xl rounded-[2rem] border border-pink-100 bg-gradient-to-b from-pink-50 to-white px-6 py-20 text-center shadow-sm">
    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-4xl text-pink-500 shadow-sm">
      ♡
    </div>

    <p className="mt-7 text-xs font-bold tracking-[0.25em] text-pink-500">
      A LITTLE SPACE FOR SOMETHING NEW
    </p>

    <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
      Your cart is taking a little break!
    </h2>

    <p className="mx-auto mt-3 max-w-md leading-7 text-gray-500">
      Looks like you haven't found your next favourite yet.
      There's a whole collection waiting to be explored.
    </p>

    <a
      href="/"
      className="mt-8 inline-flex items-center gap-2 rounded-full bg-pink-600 px-8 py-3.5 font-bold text-white shadow-md shadow-pink-200 transition hover:-translate-y-0.5 hover:bg-pink-700"
    >
      Explore Collection <span>→</span>
    </a>

    <p className="mt-6 text-xs tracking-wide text-gray-400">
      YOUR STYLE. YOUR STORY. YOUR PIXEL & PATTERN.
    </p>
  </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <section className="space-y-4">
            {cartProducts.map(item => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
              >
                <img
                  src={item.product!.image}
                  alt={item.product!.name}
                  className="h-32 w-28 rounded-xl bg-pink-50 object-cover"
                />

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">
                      {item.product!.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Size: {item.size}
                    </p>
                    <p className="mt-1 font-semibold text-pink-600">
                      ₹{item.product!.price.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 rounded-full border px-3 py-1">
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.size, -1)
                        }
                        className="font-bold"
                      >
                        −
                      </button>
                      <span className="text-sm">{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.size, 1)
                        }
                        className="font-bold"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.productId, item.size)}
                      className="text-sm font-semibold text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </section>

          <aside className="h-fit rounded-3xl border border-pink-100 bg-pink-50 p-6">
            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <div className="mt-6 flex justify-between text-sm text-gray-600">
              <span>Items ({cartProducts.reduce((n, item) => n + item.quantity, 0)})</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>

            <div className="mt-4 flex justify-between border-t border-pink-200 pt-4">
              <span className="font-bold text-gray-900">Total</span>
              <span className="text-xl font-extrabold text-pink-700">
                ₹{total.toLocaleString("en-IN")}
              </span>
            </div>

            <a
              href="/checkout"
              className="mt-7 block rounded-full bg-pink-600 px-5 py-3 text-center font-bold text-white transition hover:bg-pink-700"
            >
              Proceed to Checkout →
            </a>

            <a
              href="/"
              className="mt-4 block text-center text-sm font-semibold text-pink-700"
            >
              Continue Shopping
            </a>
          </aside>
        </div>
      )}
    </main>
  );
}
