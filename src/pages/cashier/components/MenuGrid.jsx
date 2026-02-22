import { useMemo, useState, useEffect } from "react";

export default function MenuGrid({
  menu,
  selectedTable,
  onAdd,
  onBack,
}) {
  const [category, setCategory] = useState("All");
  const [activeIndex, setActiveIndex] = useState(0);

  /* ================= SORT + GROUP ================= */
  const { groupedMenu, categories, popularItems } = useMemo(() => {
    const groups = {};
    const popular = [];

    menu.forEach(item => {
      if (item.isPopular) popular.push(item);

      const cat = item.category || "Others";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });

    Object.keys(groups).forEach(cat => {
      groups[cat].sort((a, b) => a.name.localeCompare(b.name));
    });

    return {
      groupedMenu: groups,
      categories: ["All", ...Object.keys(groups).sort()],
      popularItems: popular.sort((a, b) => a.name.localeCompare(b.name)),
    };
  }, [menu]);

  /* ================= FILTER ================= */
  const visibleCategories =
    category === "All" ? categories.slice(1) : [category];

  /* ================= FLATTEN FOR KEYBOARD ================= */
  const flatItems = useMemo(() => {
    const items = [];
    if (popularItems.length && category === "All") {
      items.push(...popularItems);
    }
    visibleCategories.forEach(cat => {
      items.push(...(groupedMenu[cat] || []));
    });
    return items;
  }, [popularItems, groupedMenu, visibleCategories, category]);

  /* ================= KEYBOARD SUPPORT ================= */
  useEffect(() => {
    const handleKey = e => {
      if (!flatItems.length) return;

      if (e.key === "ArrowRight") {
        setActiveIndex(i => Math.min(i + 1, flatItems.length - 1));
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex(i => Math.max(i - 1, 0));
      }
      if (e.key === "ArrowDown") {
        setActiveIndex(i => Math.min(i + 5, flatItems.length - 1));
      }
      if (e.key === "ArrowUp") {
        setActiveIndex(i => Math.max(i - 5, 0));
      }
      if (e.key === "Enter") {
        onAdd(flatItems[activeIndex]);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [flatItems, activeIndex, onAdd]);

  let indexCounter = -1;

  return (
    <div className="h-full flex flex-col">

      {/* HEADER */}
      <div className="flex justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold">
            {selectedTable ? `Table ${selectedTable.number}` : "New Order"}
          </h2>
          <p className="text-xs text-gray-500">Keyboard & touch enabled</p>
        </div>
        <button onClick={onBack} className="btn btn-neutral px-3 py-2 text-sm">
          Back
        </button>
      </div>

      {/* CATEGORY SLIDER */}
      <div className="flex gap-2 mb-3 overflow-x-auto">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setActiveIndex(0);
            }}
            className={`px-4 py-2 rounded-full text-sm ${
              category === cat
                ? "bg-orange-500 text-white"
                : "bg-slate-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* MENU SCROLL */}
      <div className="flex-1 overflow-y-auto space-y-6 pr-1">

        {/* ⭐ POPULAR */}
        {popularItems.length > 0 && category === "All" && (
          <section>
            <h3 className="text-sm font-semibold text-orange-600 mb-2">
              ⭐ Popular Items
            </h3>

            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">

              {popularItems.map(item => {
                indexCounter++;
                const active = indexCounter === activeIndex;

                return (
                  <button
  key={item.id}
  onClick={() => onAdd(item)}
  className={`relative
    w-28 h-24
     rounded-2xl border
    flex flex-col items-center justify-center
    text-center
    transition-all duration-150
    ${
      active
        ? "bg-orange-50 border-orange-500 ring-2 ring-orange-300"
        : "bg-white hover:border-orange-400 hover:shadow-md hover:-translate-y-0.5"
    }
  `}
>
  <div className="text-xs font-semibold text-slate-800 truncate px-1">
    {item.name}
  </div>

  <div className="text-sm font-bold text-orange-700 mt-1">
    ₹{item.price}
  </div>
</button>

                );
              })}
            </div>
          </section>
        )}

        {/* CATEGORY SECTIONS */}
        {visibleCategories.map(cat => (
          <section key={cat}>
            <h3 className="text-sm font-semibold text-orange-600 mb-2">
              {cat}
            </h3>

            <div className="grid grid-cols-5 gap-2">
              {groupedMenu[cat]?.map(item => {
                indexCounter++;
                const active = indexCounter === activeIndex;

                return (
                 <button
  key={item.id}
  onClick={() => onAdd(item)}
  className={`p-1.5 rounded-md border text-left leading-tight ${
    active
      ? "border-orange-500 ring-1 ring-orange-300"
      : "hover:border-orange-400"
  }`}
>
  <div className="text-[11px] font-medium truncate">
    {item.name}
  </div>
  <div className="text-[10px] text-orange-600 font-semibold">
    ₹{item.price}
  </div>
</button>

                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
