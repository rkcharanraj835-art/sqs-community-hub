import { motion } from "framer-motion";
import { useAuth } from "../../../hooks/useAuth";

function DashboardHeader() {
  const { profile } = useAuth();

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-[32px] border border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-[#0B1220] to-[#080b12] p-10 backdrop-blur-xl"
    >
      {/* Glow */}
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/10 blur-[120px]" />

      <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sky-400 text-sm uppercase tracking-[0.35em]">
            Dashboard
          </p>

          <h1 className="mt-3 text-4xl font-bold text-white lg:text-5xl">
            Welcome back,
            <br />
            <span className="text-sky-400">
              {profile?.username || "Pilot"}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-slate-400">
            Manage your profile, find community links, and check published event updates from one place.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] px-8 py-6">
          <p className="text-sm uppercase tracking-widest text-slate-400">
            Today
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            {today}
          </h2>

          <p className="mt-6 text-sm text-slate-400">SQS member workspace</p>
        </div>
      </div>
    </motion.section>
  );
}

export default DashboardHeader;
