import { motion } from "framer-motion";
import { FaCrown, FaRobot } from "react-icons/fa";

import SectionHeader from "../../components/common/SectionHeader";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/firebase";

const roleColors = {
  Leader: "bg-yellow-500 text-black",
  SQS_Moderator: "bg-sky-500 text-black",
  Elite: "bg-purple-500 text-white",
  Member: "bg-slate-700 text-white",
  Discord_Developer: "bg-[#5865F2] text-white",
  Web_Developer: "bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-600 text-black",
};



function Gallery() {

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadMembers() {
      setLoading(true);
      setError("");
      try {
        const snapshot = await getDocs(collection(db, "members"));
        if (active) {
          setMembers(snapshot.docs.map((memberDoc) => ({
            id: memberDoc.id,
            ...memberDoc.data(),
          })));
        }
      } catch (loadError) {
        console.error("Unable to load the SQS roster.", loadError);
        if (active) setError("The roster could not be loaded right now. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMembers();
    return () => { active = false; };
  }, [retry]);

  return (
    <main className="min-h-screen bg-[#080b12] py-28">
      <div className="mx-auto max-w-7xl px-6">

        <SectionHeader
          subtitle="SQS Roster"
          title="Meet The Squad"
          description="Every member of Square Squad plays an important role in our success. Meet the pilots behind the community."
        />

        {loading && (
          <p role="status" aria-live="polite" className="py-14 text-center text-slate-300">
            Loading the SQS roster…
          </p>
        )}

        {!loading && error && (
          <div className="rounded-lg border border-red-300/20 bg-red-300/5 p-8 text-center">
            <p role="alert" className="text-red-200">{error}</p>
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-5 rounded-xl border border-white/20 px-5 py-2.5 font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && members.length === 0 && (
          <p className="rounded-lg border border-white/10 p-10 text-center text-slate-300">
            No public member profiles are available yet.
          </p>
        )}

        {!loading && !error && members.length > 0 && <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">

          {members.map((member, index) => (

            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                delay: index * 0.1,
              }}
              whileHover={{
                y: -10,
                scale: 1.03,
              }}
              className="overflow-hidden rounded-xl border border-white/10 bg-[#111827]  transition-all duration-300 hover:border-sky-400 hover:shadow-[0_0_40px_rgba(96,165,250,0.25)]"
            >

              {/* Image */}

              <div className="relative h-72 overflow-hidden">

                <img
                  src={member.image}
                  alt={member.ign}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 hover:scale-110"
                />

                {member.role === "Leader" && (
                  <div className="absolute right-4 top-4 rounded-full bg-yellow-500 p-3 text-black shadow-lg">
                    <FaCrown />
                  </div>
                )}

              </div>

              {/* Content */}

              <div className="p-6">

                <span
                  className={`rounded-full px-4 py-1 text-xs font-bold uppercase tracking-wider ${roleColors[member.role]}`}
                >
                  {member.role}
                </span>

                <h3 className="mt-5 font-orbitron text-3xl font-bold text-white">
                  {member.ign}
                </h3>

                <p className="mt-2 text-sky-400">
                  {member.name}
                </p>

                <div className="mt-6 flex items-center gap-3 rounded-lg bg-black/20 p-4">

                  <FaRobot className="text-orange-400 text-xl" />

                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-500">
                      Top Mech
                    </p>

                    <p className="font-semibold text-white">
                      {member.favoriteMech}
                    </p>

                  </div>

                </div>

              </div>

            </motion.div>

          ))}

        </div>}

      </div>
    </main>
  );
}

export default Gallery;
