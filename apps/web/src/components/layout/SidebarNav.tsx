import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, LayoutGrid, MessageCircle, Gamepad2, BedDouble, User } from "lucide-react";

const items: Array<{ to: string; label: string; Icon: React.ComponentType<any> }> = [
  { to: "/home", label: "Home", Icon: Home },
  { to: "/tasks", label: "Tasks", Icon: LayoutGrid },
  { to: "/chat", label: "Chat", Icon: MessageCircle },
  { to: "/games", label: "Games", Icon: Gamepad2 },
  { to: "/room", label: "Room", Icon: BedDouble },
  { to: "/profile", label: "Profile", Icon: User },
];

export function SidebarNav() {
  const { pathname } = useLocation();
  return (
    <aside className="hidden md:flex md:flex-col md:w-72">
      <div className="sticky top-6 rounded-3xl border border-white/70 bg-white/70 shadow-soft p-4">
        <div className="px-3">
          <div className="text-sm font-semibold tracking-wide text-navyText/70">Pawductive</div>
          <div className="mt-1 text-xs text-navyText/60">Your buddy dashboard</div>
        </div>

        <nav className="mt-4 space-y-2">
          {items.map((it) => {
            const active = pathname === it.to;
            const Icon = it.Icon;
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition border ${
                  active
                    ? "border-lavender bg-lavender/35 text-navyText shadow-glow"
                    : "border-navyText/10 bg-white/60 text-navyText/80 hover:bg-white"
                }`}
              >
                <Icon size={18} />
                <div className="font-semibold text-sm">{it.label}</div>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

