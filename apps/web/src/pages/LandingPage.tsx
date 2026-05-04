import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Gamepad2, Heart, Star } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl border border-white/60 bg-white/70 shadow-soft p-6 md:p-10"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold tracking-wide text-navyText/80">
                Pawductive
              </p>
              <h1 className="mt-2 text-3xl md:text-4xl font-extrabold text-navyText">
                A cozy self-care buddy that levels up with you.
              </h1>
              <p className="mt-3 text-navyText/70 leading-relaxed">
                Finish tasks, grow your pet, unlock room upgrades, and get
                sweet motivation every day.
              </p>
            </div>
            <div className="hidden md:block">
              <div className="w-20 h-20 rounded-full bg-lavender/60 border border-lavender shadow-glow" />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Feature
              title="XP + Coins"
              desc="Rewards that feel good."
              color="bg-lavender/70"
              icon={Star}
              iconClass="text-[#a89fdc]"
              filledIcon
            />
            <Feature
              title="Pet Mood"
              desc="Excited, sleepy, proud."
              color="bg-mint/70"
              icon={Heart}
              iconClass="text-[#7ec9a9]"
              filledIcon
            />
            <Feature
              title="Mini Games"
              desc="Earn happiness fast."
              color="bg-babyBlue/70"
              icon={Gamepad2}
              iconClass="text-[#7eb8e0]"
            />
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              to="/signup"
              className="flex-1 rounded-2xl bg-softPink text-navyText font-semibold px-5 py-3 text-center shadow-soft hover:translate-y-[-1px] transition"
            >
              Create account
            </Link>
            <Link
              to="/login"
              className="flex-1 rounded-2xl border border-navyText/10 bg-white/70 text-navyText font-semibold px-5 py-3 text-center shadow-soft hover:translate-y-[-1px] transition"
            >
              Log in
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Feature({
  title,
  desc,
  color,
  icon: Icon,
  iconClass,
  filledIcon,
}: {
  title: string;
  desc: string;
  color: string;
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number; fill?: string; fillOpacity?: number }>;
  iconClass: string;
  filledIcon?: boolean;
}) {
  return (
    <div className={`rounded-2xl border border-navyText/10 bg-white/70 p-4`}>
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-2xl ${color} border border-white/60`}
      >
        <Icon
          className={iconClass}
          size={20}
          strokeWidth={1.75}
          fill={filledIcon ? "currentColor" : undefined}
          fillOpacity={filledIcon ? 0.28 : undefined}
        />
      </div>
      <div className="mt-3 font-bold text-navyText">{title}</div>
      <div className="mt-1 text-sm text-navyText/70 leading-relaxed">{desc}</div>
    </div>
  );
}

