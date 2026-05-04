import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, LayoutGrid, MessageCircle, Gamepad2, Sparkles } from "lucide-react";

const items: Array<{ to: string; label: string; Icon: React.ComponentType<any> }> = [
  { to: "/home", label: "Home", Icon: Home },
  { to: "/tasks", label: "Tasks", Icon: LayoutGrid },
  { to: "/chat", label: "Chat", Icon: MessageCircle },
  { to: "/games", label: "Games", Icon: Gamepad2 },
  { to: "/room", label: "Room", Icon: Sparkles },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <div className="fixed left-0 right-0 bottom-0 z-50 md:hidden">
      <div className="mx-auto mb-2 w-[min(430px,calc(100%-12px))] paw-card p-2 bg-white">
        <div className="grid grid-cols-5 gap-1">
          {items.map((it) => {
            const active = pathname === it.to;
            const Icon = it.Icon;
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`rounded-2xl px-1 py-2.5 text-center transition ${
                  active
                    ? "bg-sunYellow/80 text-navyText border-[3px] border-navyText"
                    : "text-navyText/70"
                }`}
              >
                <Icon className="mx-auto" size={18} />
                <div className="mt-1 text-[10px] font-extrabold">{it.label}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

