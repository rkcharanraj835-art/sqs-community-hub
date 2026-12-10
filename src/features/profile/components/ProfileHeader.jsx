function ProfileHeader({ profile, user, onEdit }) {
  const name = profile?.username || user?.user_metadata?.full_name || "SQS member";
  const avatar = profile?.avatar || user?.user_metadata?.avatar_url;
  const initials = name.trim().slice(0, 1).toUpperCase() || "S";

  return (
    <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
      <div className="relative h-36 bg-gradient-to-r from-sky-500/25 via-blue-600/15 to-transparent sm:h-48">
        <div className="absolute inset-0 bg-gradient-to-t from-[#080b12]/50 to-transparent" />
      </div>
      <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 items-end gap-4">
            {avatar ? (
              <img
                src={avatar}
                alt=""
                className="h-24 w-24 shrink-0 rounded-full border-4 border-[#080b12] bg-slate-800 object-cover shadow-xl sm:h-28 sm:w-28"
              />
            ) : (
              <span aria-hidden="true" className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-[#080b12] bg-sky-300/15 text-3xl font-bold text-sky-100 shadow-xl sm:h-28 sm:w-28">
                {initials}
              </span>
            )}
            <div className="min-w-0 pb-1">
              <h1 className="break-words text-2xl font-bold text-white sm:text-3xl">{name}</h1>
              {profile?.ign && <p className="mt-1 truncate text-sky-200">{profile.ign}</p>}
            </div>
          </div>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="w-full rounded-xl bg-sky-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-100 sm:w-auto"
            >
              Edit profile
            </button>
          )}
        </div>
        {profile?.bio && <p className="mt-5 max-w-3xl leading-7 text-slate-300">{profile.bio}</p>}
      </div>
    </section>
  );
}

export default ProfileHeader;
