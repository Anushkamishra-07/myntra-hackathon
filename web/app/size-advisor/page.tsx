"use client";

import Link from "next/link";
import { useState } from "react";

const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const FITS = ["Slim", "Regular", "Relaxed"];
const GRADIENT = "linear-gradient(90deg, #ff3f6c, #ff905a)";

// Approximate foot length (cm) for each UK shoe size
const SHOES = [
  { size: "UK 1", cm: 20.3 },
  { size: "UK 2", cm: 21.2 },
  { size: "UK 3", cm: 22.0 },
  { size: "UK 4", cm: 22.9 },
  { size: "UK 5", cm: 23.7 },
  { size: "UK 6", cm: 24.6 },
  { size: "UK 7", cm: 25.4 },
  { size: "UK 8", cm: 26.2 },
  { size: "UK 9", cm: 27.1 },
  { size: "UK 10", cm: 27.9 },
  { size: "UK 11", cm: 28.8 },
  { size: "UK 12", cm: 29.6 },
  { size: "UK 13", cm: 30.5 },
];

type Match = { size: string; percent: number };
type Result = { size: string; confidence: number; all: Match[] };

export default function SizeAdvisor() {
  const [mode, setMode] = useState("Clothing");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [foot, setFoot] = useState("");
  const [fit, setFit] = useState("Regular");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  function readProfile() {
    try {
      return JSON.parse(localStorage.getItem("userSizeProfile") || "{}");
    } catch {
      return {};
    }
  }

  function calculateClothing() {
    const h = Number(height);
    const w = Number(weight);
    if (h < 120 || h > 220 || w < 30 || w > 200) {
      setResult(null);
      setError("Enter height 120-220 cm and weight 30-200 kg.");
      return;
    }
    setError("");

    const bmi = w / (h / 100) ** 2;
    let score = (bmi - 17.5) / 4 + (h - 168) / 25 + 1;
    if (fit === "Slim") score -= 0.25;
    if (fit === "Relaxed") score += 0.5;

    const index = Math.min(SIZES.length - 1, Math.max(0, Math.floor(score)));
    let confidence = 60;
    if (score >= 0 && score <= SIZES.length) {
      const position = score - index;
      confidence = Math.round(70 + Math.min(position, 1 - position) * 50);
    }

    // Sizes further from your score get a lower percentage
    const bestDistance = Math.abs(score - (index + 0.5));
    const all = SIZES.map((s, i) => {
      const extra = Math.abs(score - (i + 0.5)) - bestDistance;
      return { size: s, percent: Math.max(5, Math.round(confidence - extra * 30)) };
    });

    const size = SIZES[index];
    setResult({ size, confidence, all });
    localStorage.setItem(
      "userSizeProfile",
      JSON.stringify({ ...readProfile(), heightCm: h, weightKg: w, fit, recommendedSize: size, confidence })
    );
  }

  function calculateShoe() {
    const length = Number(foot);
    if (length < 20 || length > 31) {
      setResult(null);
      setError("Enter foot length 20-31 cm.");
      return;
    }
    setError("");

    const all = SHOES.map((s) => ({
      size: s.size,
      percent: Math.max(5, Math.round(95 - Math.abs(length - s.cm) * 40)),
    }));
    const best = all.reduce((a, b) => (b.percent > a.percent ? b : a));
    setResult({ size: best.size, confidence: best.percent, all });

    const profile = readProfile();
    if (profile.recommendedSize) {
      localStorage.setItem(
        "userSizeProfile",
        JSON.stringify({ ...profile, footLengthCm: length, recommendedShoeSize: best.size, shoeConfidence: best.percent })
      );
    }
  }

  const card = "rounded-2xl border-2 border-gray-900 bg-white p-6 shadow-[8px_8px_0_#111827]";
  const input = "mt-1 w-full rounded-lg border-2 border-gray-900 bg-white p-3 focus:border-pink-600 focus:outline-none";
  const pill = (active: boolean) =>
    `rounded-full border-2 border-gray-900 p-2 text-sm font-bold ${active ? "bg-gray-900 text-white" : "bg-white"}`;

  return (
    <main
      className="min-h-screen px-4 py-10 text-gray-900"
      style={{
        backgroundColor: "#fff1f5",
        backgroundImage:
          "linear-gradient(#ffd0dd 1px, transparent 1px), linear-gradient(90deg, #ffd0dd 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span className="rounded-full bg-gray-900 px-4 py-1 font-mono text-xs text-white">
            ✦ SMART FIT ENGINE ✦
          </span>
          <h1 className="mt-4 bg-clip-text text-4xl font-black text-transparent md:text-5xl"
            style={{ backgroundImage: GRADIENT }}>
            Find Your Perfect Size
          </h1>
          <p className="mt-2 font-mono text-sm text-gray-600">Every body. Every size. More slaying.</p>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className={card}>
            <div className="mb-4 grid grid-cols-2 gap-2">
              {["Clothing", "Footwear"].map((m) => (
                <button key={m} onClick={() => { setMode(m); setResult(null); setError(""); }}
                  className={pill(mode === m)}>
                  {m}
                </button>
              ))}
            </div>

            {mode === "Clothing" ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-sm font-bold">
                    Height (cm)
                    <input type="number" placeholder="165" value={height}
                      onChange={(e) => { setHeight(e.target.value); setResult(null); }} className={input} />
                  </label>
                  <label className="text-sm font-bold">
                    Weight (kg)
                    <input type="number" placeholder="55" value={weight}
                      onChange={(e) => { setWeight(e.target.value); setResult(null); }} className={input} />
                  </label>
                </div>

                <p className="mt-4 text-sm font-bold">Your vibe</p>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {FITS.map((f) => (
                    <button key={f} onClick={() => { setFit(f); setResult(null); }} className={pill(fit === f)}>
                      {f}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <label className="text-sm font-bold">
                Foot length (cm), heel to longest toe
                <input type="number" step="0.1" placeholder="24.5" value={foot}
                  onChange={(e) => { setFoot(e.target.value); setResult(null); }} className={input} />
              </label>
            )}

            <button onClick={mode === "Clothing" ? calculateClothing : calculateShoe}
              className="mt-6 w-full rounded-lg border-2 border-gray-900 p-3 font-black uppercase text-white shadow-[4px_4px_0_#111827] active:translate-x-1 active:translate-y-1 active:shadow-none"
              style={{ backgroundImage: GRADIENT }}>
              Scan my fit ⚡
            </button>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          </div>

          <div className={`${card} flex flex-col items-center justify-center text-center`}>
            <p className="font-mono text-xs text-gray-500">&gt; FIT RESULT</p>
            <p className={`mt-2 text-7xl font-black text-pink-600 ${result ? "" : "animate-pulse"}`}>
              {result ? result.size : "?"}
            </p>

            <p className="mt-4 font-bold">Fit Confidence: {result ? `${result.confidence}%` : "--"}</p>
            <div className="mt-2 h-4 w-full overflow-hidden rounded-full border-2 border-gray-900">
              <div className="h-full transition-all duration-700"
                style={{ width: `${result?.confidence ?? 0}%`, backgroundImage: GRADIENT }} />
            </div>

            {result ? (
              <div className="mt-4 w-full space-y-1">
                <p className="text-sm font-bold">How other sizes fit you</p>
                {result.all
                  .filter((m) => mode === "Clothing" || m.percent > 5)
                  .map((m) => (
                    <div key={m.size} className="flex items-center gap-2 text-sm">
                      <span className="w-12 text-left font-bold">{m.size}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                        <div className={`h-full ${m.size === result.size ? "bg-pink-600" : "bg-gray-500"}`}
                          style={{ width: `${m.percent}%` }} />
                      </div>
                      <span className="w-10 text-right">{m.percent}%</span>
                    </div>
                  ))}
                <Link href="/" className="inline-block pt-3 font-bold text-pink-600 underline">Shop now →</Link>
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-600">Enter your details to unlock your size.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}