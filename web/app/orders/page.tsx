
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type OrderItem = {
  productId: number;
  name: string;
  size: string;
  quantity: number;
  price: number;
};

type Order = {
  id: number;
  items: OrderItem[];
  total: number;
  customerName: string;
  address: string;
  createdAt: string;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const savedOrders = localStorage.getItem("orders");
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch {
        setOrders([]);
      }
    }
    setLoaded(true);
  }, []);

  if (!loaded) return null;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
      <p className="mb-8 mt-2 text-gray-500">
        Keep track of your recent purchases.
      </p>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-pink-100 bg-pink-50 p-10 text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            No orders yet
          </h2>
          <p className="mb-6 text-gray-600">
            Your placed orders will appear here.
          </p>
          <Link
            href="/"
            className="inline-block rounded-full bg-pink-600 px-6 py-3 font-semibold text-white hover:bg-pink-700"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.slice().reverse().map((order) => (
            <section
              key={order.id}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Order #{order.id}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="rounded-full bg-green-100 px-4 py-1.5 text-sm font-semibold text-green-700">
                  Placed
                </span>
              </div>

              <div className="mb-5 space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.productId}-${item.size}-${index}`}
                    className="flex justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Size: {item.size} · Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-800">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>₹{order.total}</span>
                </div>

                <div className="mt-4 rounded-xl bg-gray-50 p-4 text-sm">
                  <p className="font-semibold text-gray-800">
                    Delivery Details
                  </p>
                  <p className="mt-1 text-gray-600">
                    {order.customerName}
                  </p>
                  <p className="text-gray-600">{order.address}</p>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <Link href="/" className="font-medium text-pink-600 hover:underline">
          ← Continue Shopping
        </Link>
      </div>
    </main>
  );
}
