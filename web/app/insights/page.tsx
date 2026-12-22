"use client";

import { useEffect, useState } from "react";
import products from "../../data/products.json";

type Outfit = { itemIds: number[] };
type Feedback = { productId: number; fitResult: string; returnReason: string };

function load(key: string) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

const nameOf = (id: number) =>
  products.find((p) => p.id === Number(id))?.name ?? `Product ${id}`;

export default function Insights() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    setOutfits(load("savedOutfits"));
    setFeedback(load("fitFeedback"));
    setOrderCount(load("orders").length);
  }, []);

  // Count how many times the same combination was saved
  const saved: Record<string, number> = {};
  outfits.forEach((o) => {
    const key = [...(o.itemIds ?? [])].sort((a, b) => a - b).map(nameOf).join(" + ");
    saved[key] = (saved[key] ?? 0) + 1;
  });
  const topOutfits = Object.entries(saved).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Count "Too small" and "Too large" for each product
  const issues: Record<number, { small: number; large: number }> = {};
  feedback.forEach((f) => {
    if (f.fitResult === "Perfect") return;
    const item = (issues[f.productId] ??= { small: 0, large: 0 });
    if (f.fitResult === "Too small") item.small++;
    if (f.fitResult === "Too large") item.large++;
  });
  const topIssues = Object.entries(issues)
    .sort((a, b) => b[1].small + b[1].large - (a[1].small + a[1].large))
    .slice(0, 5);

  const card = "rounded-2xl border-2 border-gray-900 bg-white p-6 shadow-[6px_6px_0_#111827]";
  const stats = [
    ["Orders", orderCount],
    ["Saved outfits", outfits.length],
    ["Fit feedback", feedback.length],
  ];

  return (
    <main className="min-h-screen bg-pink-50 px-4 py-10 text-gray-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-center text-4xl font-black text-pink-600">Store Insights</h1>

        <div className="mt-8 grid grid-cols-3 gap-4">
          {stats.map(([label, value]) => (
            <div key={label} className={`${card} text-center`}>
              <p className="text-3xl font-black">{value}</p>
              <p className="text-sm text-gray-600">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <section className={card}>
            <h2 className="text-lg font-black">Most-saved outfits</h2>
            {topOutfits.length === 0 && <p className="mt-3 text-sm text-gray-500">No saved outfits yet.</p>}
            {topOutfits.map(([name, count]) => (
              <p key={name} className="mt-3 flex justify-between gap-3 text-sm">
                <span>{name}</span>
                <b>{count}×</b>
              </p>
            ))}
          </section>

          <section className={card}>
            <h2 className="text-lg font-black">Top sizing issues</h2>
            {topIssues.length === 0 && <p className="mt-3 text-sm text-gray-500">No sizing issues yet.</p>}
            {topIssues.map(([id, c]) => (
              <div key={id} className="mt-3 text-sm">
                <p className="font-bold">{nameOf(Number(id))}</p>
                <p className="text-gray-600">Too small: {c.small} · Too large: {c.large}</p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}