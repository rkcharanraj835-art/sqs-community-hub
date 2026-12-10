import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import {
  UserPen,
  Newspaper,
  CalendarDays,
  Gift,
} from "lucide-react";

const actions = [
  {
    title: "Edit Profile",
    subtitle: "Update your gamer profile",
    icon: UserPen,
    to: "/profile",
  },
  {
    title: "Community Feed",
    subtitle: "See what's happening",
    icon: Newspaper,
    to: "/feed",
  },
  {
    title: "Events",
    subtitle: "See published event updates",
    icon: CalendarDays,
    to: "/events",
  },
  {
    title: "Rewards",
    subtitle: "Review community rewards",
    icon: Gift,
    to: "/rewards",
  },
];

function QuickActions() {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-bold text-white">
        Quick Actions
      </h2>

      <div className="grid gap-5 md:grid-cols-2">
        {actions.map((action, index) => {
          const Icon = action.icon;

          return (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{
                scale: 1.03,
                y: -6,
              }}
            >
              <NavLink
                to={action.to}
                className="
                  group
                  flex
                  items-center
                  justify-between
                  rounded-[28px]
                  border border-sky-500/20
                  bg-white/5
                  p-6
                  backdrop-blur-xl
                  transition
                  hover:border-sky-400/50
                  hover:bg-sky-500/10
                "
              >
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    {action.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {action.subtitle}
                  </p>
                </div>

                <div
                  className="
                    rounded-2xl
                    bg-sky-500/10
                    p-4
                    text-sky-400
                    transition
                    group-hover:rotate-12
                    group-hover:scale-110
                  "
                >
                  <Icon size={28} />
                </div>
              </NavLink>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

export default QuickActions;
