function MemberForm({
  member,
  setMember,
  onSubmit,
  onCancel,
  submitText,
}) {
  const fields = [
    ["ign", "In-game name", true, "text"],
    ["name", "Display name", false, "text"],
    ["favoriteMech", "Favorite mech", false, "text"],
    ["image", "Image URL", false, "url"],
  ];

  return (
    <section className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">

      <div className="grid gap-4 md:grid-cols-2">
        {fields.map(([name, label, required, type]) => (
          <div key={name}>
            <label htmlFor={`member-${name}`} className="mb-2 block text-sm text-slate-300">{label}</label>
            <input
              id={`member-${name}`}
              type={type}
              value={member[name]}
              required={required}
              maxLength={name === "ign" ? 40 : undefined}
              onChange={(event) => setMember({ ...member, [name]: event.target.value })}
              className="w-full rounded-lg border border-white/10 bg-slate-800 p-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            />
          </div>
        ))}

        <div>
          <label htmlFor="member-role" className="mb-2 block text-sm text-slate-300">Community role</label>
          <select
            id="member-role"
            value={member.role}
            onChange={(e) => setMember({ ...member, role: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-slate-800 p-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
          >
          <option>Leader</option>
          <option>SQS_Moderator</option>
          <option>Discord_Developer</option>
          <option>Web_Developer</option>
          <option>Elite</option>
          <option>Member</option>
          </select>
        </div>

      </div>

      <div className="mt-6 flex gap-3">

        <button
          type="button"
          onClick={onSubmit}
          className="rounded-xl bg-sky-300 px-6 py-3 font-bold text-slate-950 hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-100"
        >
          {submitText}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-white/20 px-6 py-3 font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          Cancel
        </button>

      </div>

    </section>
  );
}

export default MemberForm;
