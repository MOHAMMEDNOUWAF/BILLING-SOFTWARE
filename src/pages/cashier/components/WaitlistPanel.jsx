export default function WaitlistPanel({ orders, onSelect, activeId }) {
  if (!orders?.length) return null;

  const getTypeBadge = (type) => {
    switch (type) {
      case "parcel":
        return (
          <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
            Takeaway
          </span>
        );
      case "walk_in":
      default:
        return (
          <span className="text-xs bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full">
            New Order
          </span>
        );
    }
  };

  return (
    <div className="mt-4 p-3 rounded-xl border border-amber-300 bg-amber-50/60">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-amber-800">
          Waitlisted Orders
        </span>
        <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
          {orders.length}
        </span>
      </div>

      {/* LIST */}
      <div className="scroll-panel max-h-60 space-y-2">
        {orders.map(o => (
          <button
            key={o.id}
            onClick={() => onSelect(o)}
            className={`w-full text-left p-3 rounded-lg border transition
              ${activeId === o.id
                ? "bg-orange-50 border-orange-400"
                : "bg-white hover:bg-slate-50"}
            `}
          >
            {/* TOP ROW */}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-800">
                #{o.id.slice(-5)}
              </span>

              <span className="text-sm font-semibold text-slate-800">
                ₹{o.totalAmount}
              </span>
            </div>

            {/* META ROW */}
            <div className="flex justify-between items-center mt-1">
              <div className="text-xs text-slate-500">
                {o.createdAt?.seconds
                  ? new Date(o.createdAt.seconds * 1000).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </div>

              {getTypeBadge(o.orderType)}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
