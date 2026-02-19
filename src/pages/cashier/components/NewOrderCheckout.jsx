import { useMemo, useState } from "react";
import {
  CheckCircle,
  Coffee,
  Receipt,
  Plus,
  Minus,
  MessageCircle,
  Clock,
  Printer,
} from "lucide-react";
import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { showError, showSuccess } from "../../../lib/toast";

export default function NewOrderCheckout({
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
        <p className="mt-2 text-sm">Start a new order</p>
      </div>
    );
  }

  const items = draftOrder.items || [];

  /* ================= LOCAL STATE ================= */
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [cashPaid, setCashPaid] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  /* ================= TOTAL ================= */
  const subTotal = useMemo(
    () => items.reduce((s, i) => s + i.qty * i.price, 0),
    [items]
  );

  const discountAmount = (subTotal * Number(discountPercent || 0)) / 100;
  const finalTotal = Math.max(subTotal - discountAmount, 0);

  /* ================= PAYMENT SPLIT (FIXED) ================= */
  const cashAmount =
    paymentMethod === "split"
      ? Math.min(Number(cashPaid || 0), finalTotal)
      : paymentMethod === "cash"
      ? finalTotal
      : 0;

  const onlineAmount = finalTotal - cashAmount;

  /* ================= ADD TO WAITLIST ================= */
  const addToWaitlist = async () => {
    if (!items.length) {
      showError("No items in order");
      return;
    }

    try {
      await addDoc(collection(db, "orders"), {
        orderType: draftOrder.orderType,
        items,
        subTotal,
        discountPercent: Number(discountPercent || 0),
        discountAmount,
        totalAmount: finalTotal,
        payment: {
          method: paymentMethod,
          cash: cashAmount,
          online: onlineAmount,
        },
        customerPhone,
        status: "pending", // WAITLIST
        createdAt: serverTimestamp(),
      });

      showSuccess("Added to waitlist");
      onReset();
    } catch (err) {
      console.error(err);
      showError("Failed to add to waitlist");
    }
  };

  /* ================= CHECKOUT (PAID) ================= */
  const checkout = async () => {
    if (!items.length) {
      showError("No items in order");
      return;
    }

    try {
      await addDoc(collection(db, "orders"), {
        orderType: draftOrder.orderType,
        items,
        subTotal,
        discountPercent: Number(discountPercent || 0),
        discountAmount,
        totalAmount: finalTotal,
        payment: {
          method: paymentMethod,
          cash: cashAmount,
          online: onlineAmount,
        },
        customerPhone,
        status: "paid",
        createdAt: serverTimestamp(),
      });

      showSuccess("Order completed");
      onReset();
    } catch (err) {
      console.error(err);
      showError("Checkout failed");
    }
  };

  /* ================= DUMMY PRINT ================= */
  const printBill = () => {
    alert("Print integration pending");
  };

  /* ================= UI ================= */
  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">

      {/* HEADER */}
      <div className="px-4 py-3 border-b flex items-center gap-2 font-bold">
        <Receipt size={18} />
        New Order Checkout
      </div>

      {/* ITEMS */}
      <div className="px-4 py-3 flex flex-col gap-3">
        <div className="h-[190px] overflow-y-auto border rounded-lg bg-gray-50 px-3 py-2 space-y-1">
          {items.map(item => (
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

        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>₹{subTotal.toFixed(2)}</span>
        </div>

        <div>
          <label className="text-xs">Offer (%)</label>
          <input
            type="number"
            value={discountPercent}
            onChange={e => setDiscountPercent(e.target.value)}
            className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>₹{finalTotal.toFixed(2)}</span>
        </div>

        {/* PAYMENT METHOD */}
        <div className="flex gap-2">
          {["cash", "online", "split"].map(m => (
            <button
              key={m}
              onClick={() => setPaymentMethod(m)}
              className={`flex-1 py-2 rounded-lg text-sm ${
                paymentMethod === m
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100"
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}

          {paymentMethod === "split" && (
            <input
              type="number"
              placeholder="Cash ₹"
              value={cashPaid}
              onChange={e => setCashPaid(e.target.value)}
              className="w-24 border rounded-lg px-2 py-2 text-sm"
            />
          )}
        </div>

        {/* WHATSAPP */}
        <div className="flex gap-2">
          <input
            placeholder="Customer WhatsApp"
            value={customerPhone}
            onChange={e => setCustomerPhone(e.target.value)}
            className="flex-1 border rounded-lg px-3 py-2 text-sm"
          />
          <button className="px-3 bg-green-500 text-white rounded-lg">
            <MessageCircle size={16} />
          </button>
        </div>

        {/* PRINT + WAITLIST */}
        <div className="flex gap-3">
          <button
            onClick={printBill}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg text-sm"
          >
            <Printer size={16} />
            Print
          </button>

          <button
            onClick={addToWaitlist}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-blue-500 text-white text-sm"
          >
            <Clock size={16} />
            Add to Waitlist
          </button>
        </div>

        {/* CHECKOUT */}
        <button
          onClick={checkout}
          className="btn btn-primary w-full"
        >
          <CheckCircle size={18} />
          Checkout
        </button>

      </div>
    </div>
  );
}
