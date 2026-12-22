
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) setCart(JSON.parse(savedCart));
    setLoaded(true);
  }, []);

  const checkoutProducts = cart.map((item) => ({
    ...item,
    product: products.find((p) => p.id === item.productId),
  })).filter((item) => item.product);

  const total = checkoutProducts.reduce(
    (sum, item) => sum + item.product!.price * item.quantity,
    0
  );

  const placeOrder = () => {
    if (!name.trim() || !address.trim()) {
      setMessage("Please fill in your name and delivery address.");
      return;
    }

    if (cart.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]");

    const newOrder = {
      id: Date.now(),
      items: checkoutProducts.map((item) => ({
        productId: item.productId,
        name: item.product!.name,
        size: item.size,
        quantity: item.quantity,
        price: item.product!.price,
      })),
      total,
      customerName: name.trim(),
      address: address.trim(),
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "orders",
      JSON.stringify([...existingOrders, newOrder])
    );

    localStorage.setItem("cart", JSON.stringify([]));
    setCart([]);
    setMessage("Order placed successfully!");
  };

  if (!loaded) return null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">Checkout</h1>
      <p className="mb-8 text-gray-500">
        Just a few details before your order is placed.
      </p>

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-pink-100 bg-pink-50 p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">Your cart is empty</h2>
          <p className="mb-5 text-gray-600">Add some products before checkout.</p>
          <Link
            href="/"
            className="inline-block rounded-full bg-pink-600 px-6 py-3 font-semibold text-white"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 p-6">
            <h2 className="mb-5 text-xl font-semibold">Delivery Details</h2>

            <label className="mb-2 block text-sm font-medium">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="mb-5 w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-pink-500"
            />

            <label className="mb-2 block text-sm font-medium">
              Delivery Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your complete address"
              rows={4}
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-pink-500"
            />
          </section>

          <section className="rounded-2xl border border-gray-200 p-6">
            <h2 className="mb-5 text-xl font-semibold">Order Summary</h2>

            <div className="space-y-4">
              {checkoutProducts.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex justify-between gap-3 border-b border-gray-100 pb-3"
                >
                  <div>
                    <p className="font-medium">{item.product!.name}</p>
                    <p className="text-sm text-gray-500">
                      Size: {item.size} · Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">
                    ₹{item.product!.price * item.quantity}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <button
              onClick={placeOrder}
              className="mt-6 w-full rounded-full bg-pink-600 px-6 py-3 font-semibold text-white transition hover:bg-pink-700"
            >
              Place Order
            </button>
          </section>
        </div>
      )}

      {message && (
        <p className="mt-5 text-center font-medium text-pink-700">
          {message}
        </p>
      )}

      <div className="mt-8 text-center">
        <Link href="/cart" className="text-sm font-medium text-pink-600">
          ← Back to Cart
        </Link>
      </div>
    </main>
  );
}
