import { useEffect, useState } from "react";
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  where,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../lib/firebase";

import TableOverview from "./components/TableOverview";
import MenuGrid from "./components/MenuGrid";
import TableCheckout from "./components/TableCheckout";
import NewOrderCheckout from "./components/NewOrderCheckout"; // ✅ NEW
import WaitlistPanel from "./components/WaitlistPanel";

export default function CashierDashboard() {
  /* ================= STATE ================= */
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);

  const [uiPhase, setUiPhase] = useState("tables"); // tables | ordering
  const [selectedTable, setSelectedTable] = useState(null);

  const [draftOrder, setDraftOrder] = useState(null); // ✏️ editable
  const [activeOrder, setActiveOrder] = useState(null); // 🔒 firestore
  const [waitlistOrders, setWaitlistOrders] = useState([]);

  const [isAddingItems, setIsAddingItems] = useState(false);

  /* ================= FIRESTORE ================= */
  useEffect(() => {
    const unsubTables = onSnapshot(
      query(collection(db, "tables"), orderBy("number")),
      snap => setTables(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );

    const unsubMenu = onSnapshot(
      query(collection(db, "menu"), orderBy("name")),
      snap => setMenu(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );

    const unsubOrders = onSnapshot(
      query(collection(db, "orders"), where("status", "==", "pending")),
      snap => {
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setOrders(data);
        setWaitlistOrders(data.filter(o => o.orderType !== "dine_in"));
      }
    );

    return () => {
      unsubTables();
      unsubMenu();
      unsubOrders();
    };
  }, []);

  /* ================= OPEN TABLE ================= */
  const openOccupiedTable = (table, order) => {
    if (!order?.id) return;

    setActiveOrder(order);
    setDraftOrder(null);
    setSelectedTable(table);
    setUiPhase("tables");
    setIsAddingItems(false);
  };

  /* ================= NEW ORDER ================= */
  const startOrder = (type) => {
    setDraftOrder({
      orderType: type,
      tableId: null,
      items: [],
    });
    setActiveOrder(null);
    setSelectedTable(null);
    setUiPhase("ordering");
    setIsAddingItems(true);
  };

  /* ================= ADD ITEM ================= */
  const addToCart = (item) => {
    if (!draftOrder) return;

    setDraftOrder(prev => {
      const items = [...prev.items];
      const idx = items.findIndex(i => i.id === item.id);
      if (idx >= 0) items[idx].qty += 1;
      else items.push({ ...item, qty: 1 });
      return { ...prev, items };
    });
  };

  /* ================= QTY CONTROL ================= */
  const increaseItem = (id) => {
    if (!draftOrder) return;

    setDraftOrder(prev => ({
      ...prev,
      items: prev.items.map(i =>
        i.id === id ? { ...i, qty: i.qty + 1 } : i
      ),
    }));
  };

  const decreaseItem = (id) => {
    if (!draftOrder) return;

    setDraftOrder(prev => ({
      ...prev,
      items: prev.items
        .map(i => i.id === id ? { ...i, qty: i.qty - 1 } : i)
        .filter(i => i.qty > 0),
    }));
  };

  /* ================= SAVE TABLE ITEM EDIT ================= */
  const saveAddedItems = async () => {
    if (!draftOrder?.id) {
      setUiPhase("tables");
      setIsAddingItems(false);
      return;
    }

    await updateDoc(doc(db, "orders", draftOrder.id), {
      items: draftOrder.items,
      updatedAt: serverTimestamp(),
    });

    setDraftOrder(null);
    setIsAddingItems(false);
    setUiPhase("tables");
  };

  /* ================= RESET ================= */
  const resetAfterSubmit = () => {
    setDraftOrder(null);
    setActiveOrder(null);
    setSelectedTable(null);
    setUiPhase("tables");
    setIsAddingItems(false);
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="flex flex-1">

        {/* LEFT */}
        <aside className="w-52 bg-white border-r p-4 flex flex-col">
          <button
            onClick={() => startOrder("walk_in")}
            className="btn btn-primary mb-2"
          >
            New Order
          </button>

          <button
            onClick={() => startOrder("parcel")}
            className="btn btn-secondary"
          >
            Takeaway
          </button>

          <div className="flex-1 overflow-y-auto mt-4">
            <WaitlistPanel
              orders={waitlistOrders}
              activeId={activeOrder?.id}
              onSelect={setActiveOrder}
            />
          </div>
        </aside>

        {/* CENTER */}
        <main className="flex-1 bg-white p-6">
          {uiPhase === "tables" && (
            <TableOverview
              tables={tables}
              orders={orders}
              onSelectTable={openOccupiedTable}
            />
          )}

          {uiPhase === "ordering" && (
            <MenuGrid
              menu={menu}
              onAdd={addToCart}
              onBack={() => {
                setUiPhase("tables");
                setIsAddingItems(false);
              }}
            />
          )}
        </main>

        {/* RIGHT — 🔑 SWITCH CHECKOUT */}
        <aside className="w-80 bg-white border-l flex flex-col h-screen">

          {/* ✅ NEW ORDER */}
          {draftOrder && !activeOrder && (
            <NewOrderCheckout
              draftOrder={draftOrder}
              onIncreaseItem={increaseItem}
              onDecreaseItem={decreaseItem}
              onAddMoreItems={() => setUiPhase("ordering")}
              onReset={resetAfterSubmit}
            />
          )}

          {/* ✅ TABLE ORDER */}
          {activeOrder && (
            <TableCheckout
              draftOrder={draftOrder}
              activeOrder={activeOrder}
              selectedTable={selectedTable}
              onReset={resetAfterSubmit}
              isAddingItems={isAddingItems}
              onAddMoreItems={() => {
                setDraftOrder({
                  ...activeOrder,
                  items: [...activeOrder.items],
                });
                setUiPhase("ordering");
                setIsAddingItems(true);
              }}
              onDoneAdding={saveAddedItems}
              onIncreaseItem={increaseItem}
              onDecreaseItem={decreaseItem}
            />
          )}

        </aside>

      </div>
    </div>
  );
}
