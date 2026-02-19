import { useState, useMemo } from "react";
import {
  CheckCircle,
  Coffee,
  Receipt,
  Plus,
  Minus,
  Printer,
  MessageCircle,
} from "lucide-react";
import {
  addDoc,
  collection,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { showError, showSuccess } from "../../../lib/toast";

export default function Checkout({
  draftOrder,
  activeOrder,
  selectedTable,
  onReset,
  onAddMoreItems,
  onDoneAdding,
  onIncreaseItem,
  onDecreaseItem,
}) {
  const order = draftOrder || activeOrder;

  /* ================= EMPTY ================= */
  if (!order) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400">
        <Coffee size={40} />
        <p className="mt-2 text-sm">No order selected</p>
      </div>
    );
  }

  const items = order.items || [];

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

  /* ================= ✅ FIXED PAYMENT LOGIC ================= */
  let cashAmount = 0;
  let onlineAmount = 0;

  if (paymentMethod === "cash") {
    cashAmount = finalTotal;
    onlineAmount = 0;
  }

  if (paymentMethod === "online") {
    cashAmount = 0;
    onlineAmount = finalTotal;
  }

  if (paymentMethod === "split") {
    const cash = Math.max(
      0,
      Math.min(Number(cashPaid || 0), finalTotal)
    );
    cashAmount = cash;
    onlineAmount = finalTotal - cash;
  }

  /* ================= SUBMIT ================= */
  const submit = async () => {
    if (!items.length) {
      showError("No items in order");
      return;
    }

    try {
      const payload = {
        ...order,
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
        paymentType: paymentMethod, // 🔑 for admin analytics
        status: "paid",
        updatedAt: serverTimestamp(),
      };

      if (activeOrder?.id) {
        await updateDoc(doc(db, "orders", activeOrder.id), payload);
      } else {
        await addDoc(collection(db, "orders"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      if (selectedTable?.id) {
        await updateDoc(doc(db, "tables", selectedTable.id), {
          status: "available",
        });
      }

      showSuccess("Order completed");
      onReset();
    } catch (err) {
      console.error(err);
      showError("Checkout failed");
    }
  };

  /* ================= WHATSAPP ================= */
  const sendWhatsApp = () => {
    if (!customerPhone) {
      showError("Enter customer WhatsApp number");
      return;
    }

    const text = `
🧾 Bill Summary
${items.map(i => `${i.qty}× ${i.name} = ₹${i.qty * i.price}`).join("\n")}

Subtotal: ₹${subTotal}
Discount: ${discountPercent}%
Total: ₹${finalTotal}

Cash: ₹${cashAmount}
Online: ₹${onlineAmount}

Thank you 🙏
    `.trim();

    window.open(
      `https://wa.me/91${customerPhone}?text=${encodeURIComponent(text)}`,
      "_blank"
    );
  };

  const printBill = () => {
    alert("Print bill integration pending");
  };

  /* ================= UI ================= */
  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">

      {/* HEADER */}
      <div className="px-4 py-3 border-b flex items-center gap-2 font-bold">
        <Receipt size={18} />
        Checkout
      </div>

      {/* ITEMS */}
      <div className="px-4 py-3 flex flex-col gap-3">
        <div className="h-[190px] overflow-y-auto border rounded-lg bg-gray-50 px-3 py-2 space-y-1">
          {items.length === 0 ? (
            <div className="text-center text-xs text-gray-400 py-10">
              No items added
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex justify-between items-center text-[12px]">
                <span className="max-w-[55%] break-words">{item.name}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => onDecreaseItem(item.id)} className="p-1 hover:bg-gray-200 rounded">
                    <Minus size={12} />
                  </button>
                  <span className="w-5 text-center">{item.qty}</span>
                  <button onClick={() => onIncreaseItem(item.id)} className="p-1 hover:bg-gray-200 rounded">
                    <Plus size={12} />
                  </button>
                  <span className="w-12 text-right">₹{item.qty * item.price}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* ADD / SAVE */}
        <button
          onClick={() => (draftOrder ? onDoneAdding() : onAddMoreItems())}
          className={`w-full flex items-center justify-center gap-2 py-2 text-xs rounded-md ${
            draftOrder
              ? "bg-green-500 text-white"
              : "border text-orange-600 hover:bg-orange-50"
          }`}
        >
          <Plus size={14} />
          {draftOrder ? "Added Items" : "Add Item"}
        </button>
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
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>₹{finalTotal.toFixed(2)}</span>
        </div>

        <div className="flex gap-2">
          {["cash", "online", "split"].map(m => (
            <button
              key={m}
              onClick={() => setPaymentMethod(m)}
              className={`flex-1 py-2 rounded-lg ${
                paymentMethod === m ? "bg-orange-500 text-white" : "bg-gray-100"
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

        <div className="flex gap-2">
          <input
            placeholder="Customer WhatsApp"
            value={customerPhone}
            onChange={e => setCustomerPhone(e.target.value)}
            className="flex-1 border rounded-lg px-3 py-2 text-sm"
          />
          <button onClick={sendWhatsApp} className="px-3 bg-green-500 text-white rounded-lg">
            <MessageCircle size={16} />
          </button>
        </div>

        <div className="flex gap-3">
          <button onClick={printBill} className="px-4 py-2 bg-gray-200 rounded-lg text-sm">
            <Printer size={16} /> Print
          </button>
          <button onClick={submit} className="btn btn-primary flex-1">
            <CheckCircle size={18} /> Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
