import { CalendarDays, Gamepad2, ShieldCheck } from "lucide-react";

function ProfileOverview({ profile }) {
  const joined = profile?.created_at ? new Date(profile.created_at) : null;
  const joinedLabel = joined && !Number.isNaN(joined.valueOf())
    ? new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(joined)
    : "Not available";

  const items = [
    { icon: Gamepad2, label: "In-game name", value: profile?.ign || "Not added" },
    { icon: ShieldCheck, label: "Community role", value: profile?.role || "Member" },
    { icon: CalendarDays, label: "Member since", value: joinedLabel },
  ];

  return (
    <section aria-labelledby="profile-overview-title">
      <h2 id="profile-overview-title" className="text-xl font-bold text-white">Profile details</h2>
      <dl className="mt-5 grid gap-4 md:grid-cols-2">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-black/20 p-5">
            <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sky-200" />
            <div>
              <dt className="text-sm text-slate-400">{label}</dt>
              <dd className="mt-1 break-words font-medium text-white">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default ProfileOverview;
