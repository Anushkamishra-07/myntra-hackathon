"use client";

import { useEffect, useState } from "react";
import products from "../../data/products.json";

type Outfit = { itemIds: number[] };
type Feedback = {
  productId: number;
  fitResult: string;
  returnReason: string;
};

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

  // Count saved outfit combinations
  const saved: Record<string, number> = {};

  outfits.forEach((o) => {
    const key = [...(o.itemIds ?? [])]
      .sort((a, b) => a - b)
      .map(nameOf)
      .join(" + ");

    saved[key] = (saved[key] ?? 0) + 1;
  });

  const topOutfits = Object.entries(saved)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Count sizing issues
  const issues: Record<number, { small: number; large: number }> = {};

  feedback.forEach((f) => {
    if (f.fitResult === "Perfect") return;

    const item = (issues[f.productId] ??= {
      small: 0,
      large: 0,
    });

    if (f.fitResult === "Too small") item.small++;
    if (f.fitResult === "Too large") item.large++;
  });

  const topIssues = Object.entries(issues)
    .sort(
      (a, b) =>
        b[1].small +
        b[1].large -
        (a[1].small + a[1].large)
    )
    .slice(0, 5);

  const stats = [
    {
      label: "Total Orders",
      value: orderCount,
      icon: "🛍️",
      color: "from-pink-500 to-rose-400",
    },
    {
      label: "Saved Outfits",
      value: outfits.length,
      icon: "👗",
      color: "from-purple-500 to-pink-400",
    },
    {
      label: "Fit Feedback",
      value: feedback.length,
      icon: "📊",
      color: "from-orange-400 to-pink-500",
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-100 px-4 py-10 text-gray-900">

      <div className="mx-auto max-w-6xl">

        {/* Heading */}
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.3em] text-pink-500">
            Your Store at a Glance
          </p>

          <h1 className="text-4xl font-black tracking-tight text-gray-900 md:text-5xl">
            Store <span className="text-pink-600">Insights</span>
          </h1>

          <p className="mt-3 text-sm text-gray-500 md:text-base">
            Understand customer choices and improve their shopping experience.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-3xl border border-pink-100 bg-white p-6 shadow-lg shadow-pink-100/60 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-semibold text-gray-500">
                    {stat.label}
                  </p>

                  <p className="mt-3 text-4xl font-black text-gray-900">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.color} text-2xl shadow-md`}
                >
                  {stat.icon}
                </div>

              </div>

              <div
                className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${stat.color}`}
              />
            </div>
          ))}

        </div>

        {/* Analytics Sections */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">

          {/* Most Saved Outfits */}
          <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-lg shadow-pink-100/50 md:p-8">

            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-100 text-xl">
                👗
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Most-saved outfits
                </h2>

                <p className="text-xs text-gray-500">
                  Customer favourite combinations
                </p>
              </div>
            </div>

            {topOutfits.length === 0 ? (
              <div className="rounded-2xl bg-pink-50 p-6 text-center">
                <p className="text-3xl">✨</p>
                <p className="mt-2 text-sm text-gray-500">
                  No saved outfits yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {topOutfits.map(([name, count], index) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-pink-50/80 p-4 transition hover:bg-pink-100"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-pink-600 shadow-sm">
                        {index + 1}
                      </span>

                      <p className="text-sm font-medium leading-relaxed text-gray-700">
                        {name}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-pink-600 px-3 py-1 text-xs font-bold text-white">
                      {count}×
                    </span>
                  </div>
                ))}
              </div>
            )}

          </section>

          {/* Top Sizing Issues */}
          <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-lg shadow-pink-100/50 md:p-8">

            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-xl">
                📏
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Top sizing issues
                </h2>

                <p className="text-xs text-gray-500">
                  Products needing fit improvements
                </p>
              </div>
            </div>

            {topIssues.length === 0 ? (
              <div className="rounded-2xl bg-purple-50 p-6 text-center">
                <p className="text-3xl">💜</p>
                <p className="mt-2 text-sm text-gray-500">
                  No sizing issues yet.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {topIssues.map(([id, c]) => (
                  <div
                    key={id}
                    className="rounded-2xl bg-gray-50 p-4 transition hover:bg-purple-50"
                  >
                    <p className="mb-3 font-bold text-gray-800">
                      {nameOf(Number(id))}
                    </p>

                    <div className="flex flex-wrap gap-2">

                      <span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-700">
                        Too small: {c.small}
                      </span>

                      <span className="rounded-full bg-purple-100 px-3 py-1.5 text-xs font-bold text-purple-700">
                        Too large: {c.large}
                      </span>

                    </div>
                  </div>
                ))}
              </div>
            )}

          </section>

        </div>

        {/* Footer */}
        <div className="mt-10 text-center">
          <p className="text-xs font-medium tracking-wide text-gray-400">
            STYLESTORE FOR MYNTRA · SMARTER SHOPPING, BETTER FIT
          </p>
        </div>

      </div>
    </main>
  );
}