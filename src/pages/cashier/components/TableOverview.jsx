import { useEffect, useState } from "react";

/* ================= TIMER TICK (updates every minute) ================= */
function useMinuteTick() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick(t => t + 1);
    }, 60000);

    return () => clearInterval(id);
  }, []);
}

/* ================= FORMAT DURATION ================= */
function formatDuration(createdAt) {
  if (!createdAt?.seconds) return "—";

  const diffMin = Math.floor(
    (Date.now() - createdAt.seconds * 1000) / 60000
  );

  if (diffMin < 60) return `${diffMin} min`;

  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;

  return `${h}h ${m}m`;
}

/* ================= COMPONENT ================= */
export default function TableOverview({
  tables = [],
  orders = [],
  onSelectTable,
}) {
  useMinuteTick(); // ⏱ live timer refresh

  const floorOrder = ["OUTDOOR", "GROUND", "1st FLOOR"];

  // Normalize floor (safety for old data)
  const normalizedTables = tables.map(t => ({
    ...t,
    floor: t.floor || "GROUND",
  }));

  return (
    <div className="space-y-12">
      {floorOrder.map(floor => {
        const floorTables = normalizedTables.filter(
          t => t.floor === floor
        );

        if (floorTables.length === 0) return null;

        return (
          <section key={floor}>
            {/* FLOOR HEADER */}
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-lg font-bold text-slate-800">
                {floor}
              </h2>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* TABLE GRID */}
            <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(110px,1fr))]">
              {floorTables.map(table => {
                const order = orders.find(
                  o =>
                    o.tableId === table.id &&
                    o.status === "pending"
                );

                const isOccupied = Boolean(order);

                return (
                  <button
                    key={table.id}
                    disabled={!isOccupied}
                    onClick={() =>
                      isOccupied && onSelectTable(table, order)
                    }
                    className={`relative
                      w-28 h-24 rounded-2xl border
                      transition-all duration-150
                      ${
                        isOccupied
                          ? "bg-orange-50 border-orange-400 hover:shadow-md hover:-translate-y-0.5"
                          : "bg-green-50 border-green-400 cursor-not-allowed"
                      }
                    `}
                  >
                    {isOccupied ? (
                      <div className="h-full flex flex-col items-center justify-center gap-1 text-center">
                        {/* TOTAL */}
                        <div className="text-lg font-bold text-orange-700">
                          ₹{order.totalAmount}
                        </div>

                        {/* TIMER */}
                        <div className="text-xs text-slate-500">
                          {formatDuration(order.createdAt)}
                        </div>

                        {/* TABLE NUMBER */}
                        <div className="text-sm font-semibold text-slate-800">
                          Table {table.number}
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center">
                        <div className="text-sm font-semibold text-slate-800">
                          Table {table.number}
                        </div>
                        <div className="text-xs text-green-700 mt-1">
                          Available
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* EMPTY STATE */}
      {normalizedTables.length === 0 && (
        <div className="text-center text-gray-400 py-10">
          No tables configured
        </div>
      )}
    </div>
  );
}
