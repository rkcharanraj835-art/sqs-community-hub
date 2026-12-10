import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/firebase";

function Clan() {
  const [clans, setClans] = useState([]);
  const [selectedClan, setSelectedClan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchClans = async () => {
      setLoading(true);
      setError("");
      try {
        const querySnapshot = await getDocs(collection(db, "clans"));

        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (active) setClans(data);
      } catch (error) {
        console.error("Unable to load clan information.", error);
        if (active) setError("Clan information could not be loaded. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchClans();
    return () => { active = false; };
  }, [retry]);

  const handleSelectClan = (clan) => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });

  setSelectedClan(clan);
};

const handleBack = () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });

  setSelectedClan(null);
};

  if (loading) {
  return (
    <section className="flex min-h-screen items-center justify-center bg-[#080b12]" role="status" aria-live="polite">
      <p className="text-lg text-slate-200">Loading clans…</p>
    </section>
  );
}

  return (
    <section className="min-h-screen bg-[#080b12] px-6 py-28">
      <div className="mx-auto max-w-7xl">

        {!selectedClan ? (
          <>
            <h1 className="mb-4 text-center font-orbitron text-5xl font-bold text-white">
              Our Clans
            </h1>

            <p className="mb-14 text-center text-slate-400">
              Choose a clan to view its members.
            </p>

            {error && (
              <div className="mb-8 rounded-lg border border-red-300/20 bg-red-300/5 p-6 text-center">
                <p role="alert" className="text-red-200">{error}</p>
                <button
                  type="button"
                  onClick={() => setRetry((value) => value + 1)}
                  className="mt-4 rounded-xl border border-white/20 px-5 py-2 text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
                >
                  Try again
                </button>
              </div>
            )}

            {!error && clans.length === 0 && (
              <p className="rounded-lg border border-white/10 p-10 text-center text-slate-300">
                No clan information has been published yet.
              </p>
            )}

            {!error && clans.length > 0 && <div className="grid gap-10 md:grid-cols-2">

              {clans.map((clan) => (
                <motion.button
                  type="button"
                  key={clan.name}
                  whileHover={{ y: -8, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectClan(clan)}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-[#111827] text-left  transition hover:border-sky-400 hover:shadow-[0_0_40px_rgba(96,165,250,.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  {/* Image */}
                  <div className="flex justify-center bg-gradient-to-b from-slate-800 via-slate-900 to-[#080b12] p-8">
                    <img
                      src={clan.image}
                      alt={clan.name}
                      loading="lazy"
                      decoding="async"
                      className="max-h-[650px] w-auto rounded-lg object-contain transition duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* Info */}
                  <div className="border-t border-white/10 p-6 text-center">
                    <h2 className="font-orbitron text-3xl font-bold text-white">
                      {clan.name}
                    </h2>

                    <p className="mt-2 text-lg text-sky-400">
                      {clan.members.length} Members
                    </p>

                    <p className="mt-3 text-sm text-slate-400">
                      Click to view clan members →
                    </p>
                  </div>
                </motion.button>
              ))}

            </div>}
          </>
        ) : (
          <>
            <button
              onClick={handleBack}
              className="mb-8 rounded-xl border border-sky-400 px-5 py-2 text-sky-400 transition hover:bg-sky-400 hover:text-black"
            >
              ← Back to Clans
            </button>

            <h1 className="mb-10 font-orbitron text-4xl font-bold text-white">
              {selectedClan.name}
            </h1>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111827] ">

  <table className="min-w-[700px] w-full">

                <thead className="bg-sky-500/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-sky-400">#</th>
                    <th className="px-6 py-4 text-left text-sky-400">Player</th>
                    <th className="px-6 py-4 text-left text-sky-400">Player ID</th>
                    <th className="px-6 py-4 text-left text-sky-400">
                      Inventory Power
                    </th>
                    <th className="px-6 py-4 text-left text-sky-400">
                        Role
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {selectedClan.members.map((member, index) => (
                    <tr
                      key={member.id}
                      className="border-t border-white/10 transition hover:bg-[#111827]"
                    >
                      <td className="px-6 py-5 text-white">
                        {index + 1}
                      </td>

                      <td className="px-6 py-5 font-semibold text-white">
                        {member.name}
                      </td>

                      <td className="px-6 py-5 text-slate-300">
                        {member.id}
                      </td>

                      <td className="px-6 py-5 font-semibold text-sky-400">
                        {member.power.toLocaleString()}
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-full bg-sky-500/10 px-3 py-1 text-sm font-medium text-sky-400">
                          {member.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          </>
        )}

      </div>
    </section>
  );
}

export default Clan;
