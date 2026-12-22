"use client";

import { useEffect, useState } from "react";

type OrderItem = {
  productId: number;
  name: string;
  size: string;
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  items: OrderItem[];
  total: number;
  customerName: string;
  address: string;
  createdAt: string;
};

type Feedback = {
  orderId: string;
  productId: number;
  fitResult: "Too small" | "Perfect" | "Too large";
  returnReason: string;
  createdAt: string;
};

function CustomDropdown({
  label,
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const selected = options.find((option) => option.value === value);

  return (
    <div className="mb-6">
      <label className="mb-2 block font-bold text-gray-800">
        {label}
      </label>

      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen(!open)}
          className={`flex w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition ${
            disabled
              ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
              : open
              ? "border-pink-500 bg-pink-50"
              : "border-pink-200 bg-white hover:border-pink-400"
          }`}
        >
          <span className={selected ? "text-gray-800" : "text-gray-400"}>
            {selected ? selected.label : placeholder}
          </span>

          <span
            className={`text-pink-600 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          >
            ▼
          </span>
        </button>

        {open && !disabled && (
          <div className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border-2 border-pink-200 bg-white shadow-[4px_4px_0px_#ec4899]">
            {options.length > 0 ? (
              options.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`block w-full px-4 py-3 text-left transition hover:bg-pink-100 hover:text-pink-700 ${
                    value === option.value
                      ? "bg-pink-50 font-bold text-pink-600"
                      : "text-gray-700"
                  }`}
                >
                  {option.label}
                  {value === option.value && (
                    <span className="float-right">✓</span>
                  )}
                </button>
              ))
            ) : (
              <p className="px-4 py-3 text-gray-400">
                No options available
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderId, setOrderId] = useState("");
  const [productId, setProductId] = useState("");
  const [fitResult, setFitResult] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setOrders(JSON.parse(localStorage.getItem("orders") || "[]"));
  }, []);

  const selectedOrder = orders.find(
    (order) => order.id === orderId
  );

  const handleSubmit = () => {
    if (!orderId || !productId || !fitResult || !returnReason) {
      setMessage("Please complete all fields.");
      return;
    }

    const feedback: Feedback = {
      orderId,
      productId: Number(productId),
      fitResult: fitResult as Feedback["fitResult"],
      returnReason,
      createdAt: new Date().toISOString(),
    };

    const existingFeedback: Feedback[] = JSON.parse(
      localStorage.getItem("fitFeedback") || "[]"
    );

    existingFeedback.push(feedback);

    localStorage.setItem(
      "fitFeedback",
      JSON.stringify(existingFeedback)
    );

    setMessage("Thank you! Your feedback has been submitted.");

    setOrderId("");
    setProductId("");
    setFitResult("");
    setReturnReason("");
  };

  return (
    <main className="min-h-screen bg-pink-50 px-5 py-12 text-gray-900">
      <div className="mx-auto max-w-2xl">

        <h1 className="mb-3 text-center text-4xl font-extrabold text-pink-600">
          Fit Feedback
        </h1>

        <p className="mb-10 text-center text-gray-600">
          Help us improve your shopping experience.
          Tell us how your outfit fits!
        </p>

        <div className="rounded-2xl border-2 border-gray-900 bg-white p-7 shadow-[8px_8px_0px_#111827]">

          <CustomDropdown
            label="Select Your Order"
            placeholder="Choose an order"
            value={orderId}
            onChange={(value) => {
              setOrderId(value);
              setProductId("");
            }}
            options={orders.map((order) => ({
              value: order.id,
              label: `Order #${order.id}`,
            }))}
          />

          <CustomDropdown
            label="Select Product"
            placeholder="Choose a product"
            value={productId}
            disabled={!selectedOrder}
            onChange={setProductId}
            options={
              selectedOrder
                ? selectedOrder.items.map((item, index) => ({
                    value: String(item.productId),
                    label: `${item.name} (Size: ${item.size})`,
                  }))
                : []
            }
          />

          <label className="mb-3 block font-bold">
            How does the product fit?
          </label>

          <div className="mb-7 grid grid-cols-3 gap-3">
            {["Too small", "Perfect", "Too large"].map((fit) => (
              <button
                key={fit}
                type="button"
                onClick={() => setFitResult(fit)}
                className={`rounded-xl border-2 p-3 font-semibold transition ${
                  fitResult === fit
                    ? "border-pink-600 bg-pink-100 text-pink-700 shadow-md"
                    : "border-pink-200 bg-white hover:border-pink-500 hover:bg-pink-50"
                }`}
              >
                {fit}
              </button>
            ))}
          </div>

          <CustomDropdown
            label="Return / Fit Reason"
            placeholder="Select a reason"
            value={returnReason}
            onChange={setReturnReason}
            options={[
              { value: "Size too small", label: "Size too small" },
              { value: "Size too large", label: "Size too large" },
              { value: "Tight around waist", label: "Tight around waist" },
              { value: "Loose fitting", label: "Loose fitting" },
              { value: "Uncomfortable fit", label: "Uncomfortable fit" },
              { value: "Other", label: "Other" },
            ]}
          />

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-xl bg-pink-600 py-3 font-bold text-white transition hover:bg-pink-700 hover:shadow-lg active:scale-95"
          >
            Submit Feedback
          </button>

          {message && (
            <p className="mt-5 text-center font-semibold text-pink-600">
              {message}
            </p>
          )}

          {orders.length === 0 && (
            <p className="mt-5 text-center text-sm text-gray-500">
              No orders found. Place an order before submitting feedback.
            </p>
          )}

        </div>
      </div>
    </main>
  );
}