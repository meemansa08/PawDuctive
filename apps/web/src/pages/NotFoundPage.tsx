import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-white/70 bg-white/70 shadow-soft p-6">
        <div className="text-3xl font-extrabold text-navyText">404</div>
        <div className="mt-2 text-sm text-navyText/70">
          This page doesn’t exist.
        </div>
        <div className="mt-5">
          <Link
            to="/home"
            className="inline-flex rounded-2xl bg-lavender px-5 py-3 font-semibold text-navyText shadow-soft hover:translate-y-[-1px] transition"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

