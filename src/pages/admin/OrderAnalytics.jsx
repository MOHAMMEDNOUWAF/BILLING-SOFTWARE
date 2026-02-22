import { useState, useEffect } from "react";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { BarChart3, Calendar, IndianRupee, Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const PAGE_SIZE = 10;

export default function OrderAnalytics() {
  const today = new Date().toISOString().slice(0, 10);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [stats, setStats] = useState({
    totalSales: 0,
    orderCount: 0,
    cashAmount: 0,
    onlineAmount: 0,
  });

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    fetchOrders();
  }, [fromDate, toDate]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);

      const allOrders = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          date: data.createdAt
            ? data.createdAt.toDate().toISOString().slice(0, 10)
            : null,
        };
      });

      const filtered = allOrders.filter(
        (o) => o.date && o.date >= fromDate && o.date <= toDate
      );

      setOrders(filtered);

      const paidOrders = filtered.filter((o) => o.status === "paid");

      const totalSales = paidOrders.reduce(
        (sum, o) => sum + (o.totalAmount || 0),
        0
      );

      const cashAmount = paidOrders.reduce(
        (sum, o) => sum + (o.payment?.cash || 0),
        0
      );

      const onlineAmount = paidOrders.reduce(
        (sum, o) => sum + (o.payment?.online || 0),
        0
      );

      setStats({
        totalSales,
        orderCount: paidOrders.length,
        cashAmount,
        onlineAmount,
      });
    } catch (err) {
      console.error("Analytics error", err);
    }
    setLoading(false);
  };

  const formatPayment = (order) => {
    if (!order.payment) return "-";

    if (order.payment.method === "split") {
      return `Cash ₹${order.payment.cash} / Online ₹${order.payment.online}`;
    }

    return order.payment.method?.toUpperCase() || "-";
  };

  const downloadPDF = () => {
    const paidOrders = orders.filter((o) => o.status === "paid");

    if (!paidOrders.length) {
      alert("No paid orders available for selected dates");
      return;
    }

    const doc = new jsPDF("p", "mm", "a4");
    let y = 15;

    doc.setFontSize(18);
    doc.text("Order Analytics Report", 14, y);
    y += 6;

    doc.setFontSize(10);
    doc.text(`Date Range: ${fromDate} to ${toDate}`, 14, y);
    y += 10;

    doc.text(`Total Sales: ₹${stats.totalSales}`, 14, y);
    y += 5;
    doc.text(`Paid Orders: ${stats.orderCount}`, 14, y);
    y += 5;
    doc.text(`Cash: ₹${stats.cashAmount}`, 14, y);
    y += 5;
    doc.text(`Online: ₹${stats.onlineAmount}`, 14, y);

    autoTable(doc, {
      startY: y + 8,
      head: [["Order ID", "Date & Time", "Table", "Items", "Payment", "Total", "Status"]],
      body: paidOrders.map((o) => [
        o.id.slice(0, 6),
        o.createdAt?.toDate().toLocaleString("en-IN") || "--",
        o.tableNumber || "-",
        o.items.map((i) => `${i.qty}x ${i.name}`).join(", "),
        formatPayment(o),
        `₹${o.totalAmount}`,
        "PAID",
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [255, 165, 0] },
    });

    doc.save(`paid_orders_${fromDate}_to_${toDate}.pdf`);
  };

  return (
    <section id ="order-analytics" className="w-full bg-white rounded-xl border p-6 scroll-mt-28">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <BarChart3 /> Order Analytics
        </h3>

        <div className="flex gap-2 items-center">
          <Calendar size={18} />
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </div>

        <button
          onClick={downloadPDF}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg"
        >
          <Download size={18} /> Download PDF
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Stat label="Total Sales" value={stats.totalSales} />
        <Stat label="Paid Orders" value={stats.orderCount} />
        <Stat label="Cash" value={stats.cashAmount} />
        <Stat label="Online" value={stats.onlineAmount} />
      </div>

      {/* TABLE */}
      {loading ? (
        <p className="text-center py-10 text-gray-400">Loading analytics…</p>
      ) : (
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full text-sm">
            <thead className="bg-orange-50">
              <tr>
                <Th>Order ID</Th>
                <Th>Date</Th>
                <Th>Table</Th>
                <Th>Items</Th>
                <Th>Total</Th>
                <Th>Status</Th>
                <Th>Payment</Th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, visibleCount).map((o) => {
                const items = o.items.map((i) => `${i.qty}x ${i.name}`);
                const expanded = expandedOrderId === o.id;

                return (
                  <tr key={o.id} className="border-t align-top">
                    <Td>#{o.id.slice(0, 6)}</Td>
                    <Td>{o.createdAt?.toDate().toLocaleString()}</Td>
                    <Td className="text-center">{o.tableNumber || "-"}</Td>
                    <Td>
                      {(expanded ? items : items.slice(0, 3)).map((t, i) => (
                        <div key={i}>{t}</div>
                      ))}
                      {items.length > 3 && (
                        <button
                          onClick={() => setExpandedOrderId(expanded ? null : o.id)}
                          className="text-xs text-orange-500"
                        >
                          {expanded ? "Show less" : `+${items.length - 3} more`}
                        </button>
                      )}
                    </Td>
                    <Td className="text-right font-bold">₹{o.totalAmount}</Td>
                    <Td className="text-center">{o.status}</Td>
                    <Td className="text-center">{formatPayment(o)}</Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ---------------- helpers ---------------- */

const Stat = ({ label, value }) => (
  <div className="p-4 rounded-xl bg-gray-50">
    <div className="text-sm">{label}</div>
    <div className="text-2xl font-bold flex items-center gap-1">
      <IndianRupee size={18} /> {value}
    </div>
  </div>
);

const Th = ({ children }) => (
  <th className="px-4 py-3 text-left text-xs font-semibold uppercase">
    {children}
  </th>
);

const Td = ({ children, className = "" }) => (
  <td className={`px-4 py-3 ${className}`}>{children}</td>
);
