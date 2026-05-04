import React from "react";
import { BottomNav } from "./BottomNav";
import { SidebarNav } from "./SidebarNav";
import { useAuth } from "../../state/AuthContext";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen px-3 py-4 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="md:flex md:gap-6">
          <SidebarNav />
          <main className="mx-auto w-full max-w-[430px] rounded-[34px] border-[5px] border-navyText bg-warmCream shadow-soft pb-24 md:pb-6">
            {children}
          </main>
        </div>

        <BottomNav />

        {user ? (
          <div className="hidden md:block fixed top-6 right-8 z-50">
            <div className="paw-card px-4 py-3 bg-sunYellow/75">
              <div className="text-xs font-bold text-navyText/70">Coins</div>
              <div className="mt-1 text-2xl font-extrabold text-navyText">
                {user.coins}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

