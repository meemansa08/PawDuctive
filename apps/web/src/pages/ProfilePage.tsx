import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";

export default function ProfilePage() {
  const auth = useAuth();
  const navigate = useNavigate();

  return (
    <div className="px-0 py-0">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-3xl font-extrabold text-navyText">Profile</h1>
        <p className="mt-1 text-sm text-navyText/70">Manage your buddy and settings.</p>

        <div className="mt-6 rounded-3xl border border-white/70 bg-white/70 shadow-soft p-6">
          <div className="text-sm font-semibold text-navyText/70">Account</div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm text-navyText/70">Name</div>
              <div className="font-bold text-navyText">{auth.user?.name}</div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm text-navyText/70">Email</div>
              <div className="font-bold text-navyText">{auth.user?.email}</div>
            </div>
          </div>

          <div className="mt-6">
            <Link
              to="/onboarding"
              className="mb-3 block w-full rounded-2xl border border-navyText/15 bg-mint/55 px-4 py-3 text-center font-semibold text-navyText hover:translate-y-[-1px] transition"
            >
              Customize pet
            </Link>
            <button
              type="button"
              onClick={async () => {
                await auth.logout();
                navigate("/login");
              }}
              className="w-full rounded-2xl border border-navyText/15 bg-white px-4 py-3 font-semibold text-navyText hover:translate-y-[-1px] transition"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

