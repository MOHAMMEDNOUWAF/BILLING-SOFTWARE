import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  Coffee,
  Receipt,
  Plus,
  Minus,
  Clock,
  Printer,
} from "lucide-react";
import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
  query,
  where,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { showError, showSuccess } from "../../../lib/toast";

export default function TakeawayCheckout({
  draftOrder,
  onIncreaseItem,
  onDecreaseItem,
  onReset,
}) {
  /* ================= EMPTY ================= */
  if (!draftOrder) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400">
        <Coffee size={40} />
        <p className="mt-2 text-sm">Start a takeaway order</p>
      </div>
    );
  }

  const items = draftOrder.items || [];

  /* ================= ONLINE PLATFORMS ================= */
  const [platforms, setPlatforms] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, "onlinePlatforms"),
      where("isActive", "==", true)
    );

    const unsub = onSnapshot(q, (snap) => {
      setPlatforms(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      );
    });

    return () => unsub();
  }, []);

  /* ================= PRICE CALCULATION ================= */

  const baseSubTotal = useMemo(
    () => items.reduce((s, i) => s + i.qty * i.price, 0),
    [items]
  );

  const platformPercent = selectedPlatform?.percentage || 0;

  const platformExtra = (baseSubTotal * platformPercent) / 100;
  const finalTotal = Math.round(baseSubTotal + platformExtra);

  /* ================= BUILD FINAL ITEMS ================= */
  const finalItems = useMemo(() => {
    if (!selectedPlatform) return [];

    return items.map((i) => {
      const baseTotal = i.qty * i.price;
      const extra = (baseTotal * platformPercent) / 100;

      return {
        ...i,
        basePrice: i.price,
        finalPrice: Math.round(i.price + (i.price * platformPercent) / 100),
        finalTotal: Math.round(baseTotal + extra),
      };
    });
  }, [items, selectedPlatform, platformPercent]);

  /* ================= SAVE (WAITLIST / PAID) ================= */

  const saveOrder = async (status) => {
    if (!items.length) {
      showError("No items in order");
      return;
    }

    if (!selectedPlatform) {
      showError("Select an online platform");
      return;
    }

    try {
      await addDoc(collection(db, "orders"), {
        orderType: "takeaway",

        platform: {
          name: selectedPlatform.name,
          percentage: selectedPlatform.percentage,
        },

        items: finalItems,

        subTotal: finalTotal,
        totalAmount: finalTotal,

        paymentType: "online", // 🔑 FIXES ANALYTICS
        status,

        createdAt: serverTimestamp(),
      });

      showSuccess(
        status === "paid"
          ? "Order completed"
          : "Added to waitlist"
      );

      onReset();
    } catch (err) {
      console.error(err);
      showError("Failed to save order");
    }
  };

  /* ================= UI ================= */
  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">

      {/* HEADER */}
      <div className="px-4 py-3 border-b flex items-center gap-2 font-bold">
        <Receipt size={18} />
        Takeaway Checkout
      </div>

      {/* ITEMS */}
      <div className="px-4 py-3 flex flex-col gap-3">
        <div className="h-[190px] overflow-y-auto border rounded-lg bg-gray-50 px-3 py-2 space-y-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center text-[12px]"
            >
              <span className="max-w-[55%] break-words">
                {item.name}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onDecreaseItem(item.id)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <Minus size={12} />
                </button>

                <span className="w-5 text-center">{item.qty}</span>

                <button
                  onClick={() => onIncreaseItem(item.id)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <Plus size={12} />
                </button>

                <span className="w-12 text-right">
                  ₹{item.qty * item.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <div className="border-t px-4 py-4 space-y-4">

        {/* PLATFORM SELECTOR */}
        <div>
          <p className="text-xs font-semibold mb-2">Online Platform</p>
          <div className="flex gap-2 flex-wrap">
            {platforms.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPlatform(p)}
                className={`px-3 py-2 rounded-lg text-sm ${
                  selectedPlatform?.id === p.id
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100"
                }`}
              >
                {p.name} +{p.percentage}%
              </button>
            ))}
          </div>
        </div>

        {/* TOTAL */}
        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>₹{finalTotal}</span>
        </div>

        {/* ACTIONS */}
        <div className="flex gap-3">
          <button
            onClick={() => alert("Print integration pending")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg text-sm"
          >
            <Printer size={16} />
            Print
          </button>

          <button
            onClick={() => saveOrder("pending")}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-blue-500 text-white text-sm"
          >
            <Clock size={16} />
            Add to Waitlist
          </button>
        </div>

        <button
          onClick={() => saveOrder("paid")}
          className="btn btn-primary w-full"
        >
          <CheckCircle size={18} />
          Checkout
        </button>
      </div>
    </div>
  );
}
