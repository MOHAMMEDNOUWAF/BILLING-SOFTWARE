import { useEffect, useState } from "react";
import {
  BarChart3,
  LayoutGrid,
  Users,
  Utensils
} from "lucide-react";

const shortcuts = [
  { id: "order-analytics", label: "Analytics", icon: BarChart3 },
  { id: "table-management", label: "Tables", icon: LayoutGrid },
  { id: "user-management", label: "Users", icon: Users },
  { id: "menu-management", label: "Menu", icon: Utensils },
];

export default function AdminShortcuts() {
  const [activeId, setActiveId] = useState("order-analytics");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root: null,
        threshold: [0.25, 0.5, 0.75],
        rootMargin: "-80px 0px -60% 0px"
      }
    );

    shortcuts.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="fixed top-[48px] left-1/2 -translate-x-1/2 z-50">
      {/* TOP-CENTER SHORTCUT BAR */}
      <div className="fixed top-[20px] left-1/2 -translate-x-1/2 z-50">
        <div className="inline-flex gap-2 px-2 py-0.5 rounded-xl
               border border-brand-orange/20
               bg-white shadow-md">
          {shortcuts.map(({ id, label, icon: Icon }) => {
            const isActive = activeId === id;

            return (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg
                  text-sm font-semibold transition-all
                  ${isActive
                    ? "bg-brand-orange text-white shadow"
                    : "bg-brand-orange/5 text-brand-orange hover:bg-brand-orange/10"
                  }`}
              >
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
