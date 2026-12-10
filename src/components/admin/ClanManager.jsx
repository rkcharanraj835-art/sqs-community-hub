import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";
import toast from "react-hot-toast";

function ClanManager() {
  const [clans, setClans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [editing, setEditing] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
  id: "",
  power: "",
  role: "",
});

const [showAdd, setShowAdd] = useState(null);

const [newMember, setNewMember] = useState({
  name: "",
  id: "",
  power: "",
  role: "Member",
});

  useEffect(() => {
    let active = true;
    getDocs(collection(db, "clans"))
      .then((snapshot) => {
        if (active) setClans(snapshot.docs.map((clanDoc) => ({ id: clanDoc.id, ...clanDoc.data() })));
      })
      .catch((error) => {
        console.error("Unable to load clans in admin.", error);
        if (active) setLoadError(true);
        toast.error("Clan records could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

    const saveMember = async (clanId, memberId) => {
  try {
    const clan = clans.find((c) => c.id === clanId);
    const power = Number(formData.power);
    if (!clan || formData.power === "" || !Number.isFinite(power) || power < 0) {
      toast.error("Enter a valid inventory power value.");
      return;
    }

    const updatedMembers = (Array.isArray(clan.members) ? clan.members : [])
  .map((member) =>
    member.id === memberId
      ? {
          ...formData,
            power,
        }
      : member
  )
  .sort((a, b) => b.power - a.power);
    await updateDoc(doc(db, "clans", clanId), {
      members: updatedMembers,
    });

    setClans(
      clans.map((c) =>
        c.id === clanId
          ? {
              ...c,
              members: updatedMembers,
            }
          : c
      )
    );

    setEditing(null);

    toast.success("Member updated successfully!");
  } catch (err) {
    console.error(err);
    toast.error("Member update failed. Please try again.");
  }
};

const deleteMember = async (clanId, memberId) => {
  if (!window.confirm("Delete this member?")) return;

  try {
    const clan = clans.find((c) => c.id === clanId);

    const updatedMembers = clan.members.filter(
      (member) => member.id !== memberId
    );

    await updateDoc(doc(db, "clans", clanId), {
      members: updatedMembers,
    });

    setClans(
      clans.map((c) =>
        c.id === clanId
          ? {
              ...c,
              members: updatedMembers,
            }
          : c
      )
    );

    toast.success("Member deleted!");
  } catch (err) {
    console.error(err);
    toast.error("Member could not be deleted. Please try again.");
  }
};

const createMember = async (clanId) => {
  try {
    const clan = clans.find((c) => c.id === clanId);
    const power = Number(newMember.power);
    if (!clan || newMember.power === "" || !newMember.name.trim() || !newMember.id.trim() || !Number.isFinite(power) || power < 0) {
      toast.error("Enter a name, player ID, and valid inventory power.");
      return;
    }

    const updatedMembers = [
  ...(Array.isArray(clan.members) ? clan.members : []),
  {
    ...newMember,
    name: newMember.name.trim(),
    id: newMember.id.trim(),
    power,
  },
].sort((a, b) => b.power - a.power);
    await updateDoc(doc(db, "clans", clanId), {
      members: updatedMembers,
    });

    setClans(
      clans.map((c) =>
        c.id === clanId
          ? {
              ...c,
              members: updatedMembers,
            }
          : c
      )
    );

    setShowAdd(null);

    setNewMember({
      name: "",
      id: "",
      power: "",
      role: "Member",
    });

    toast.success("Member created successfully!");
  } catch (err) {
    console.error(err);
    toast.error("Member could not be added. Please try again.");
  }
};

  return (
    <div className="min-w-0 p-5 sm:p-8">
      <h1 className="mb-10 text-4xl font-bold text-white">
        Clan Manager
      </h1>

      {loading && <p role="status" className="text-slate-300">Loading clan records…</p>}
      {!loading && loadError && <p role="alert" className="mb-8 text-red-200">Clan records could not be loaded.</p>}
      {!loading && !loadError && clans.length === 0 && <p className="mb-8 text-slate-300">No clan records are available.</p>}

      {!loading && !loadError && clans.map((clan) => (
        <div
          key={clan.id}
          className="mb-10 rounded-2xl border border-sky-500/20 bg-white/5 p-6"
        >
          <h2 className="mb-5 text-2xl font-bold text-sky-400">
            {clan.name}
          </h2>

        <button
          onClick={() => {
            setShowAdd(clan.id);

            setNewMember({
              name: "",
              id: "",
              power: "",
              role: "Member",
            });
          }}
          className="mb-6 rounded-xl bg-green-500 px-5 py-3 font-bold text-black"
        >
            + Add Member
        </button>

        {showAdd === clan.id && (
        <div className="mb-8 grid grid-cols-2 gap-4 rounded-xl bg-white/5 p-6">

          <input
            placeholder="Player Name"
            value={newMember.name}
            onChange={(e)=>
              setNewMember({...newMember,name:e.target.value})
            }
            className="rounded-lg bg-slate-800 p-3 text-white"
          />

          <input
            placeholder="Player ID"
            value={newMember.id}
            onChange={(e)=>
              setNewMember({...newMember,id:e.target.value})
            }
            className="rounded-lg bg-slate-800 p-3 text-white"
          />

          <input
            placeholder="Power"
            value={newMember.power}
            onChange={(e)=>
              setNewMember({...newMember,power:e.target.value})
            }
            className="rounded-lg bg-slate-800 p-3 text-white"
          />

          <select
            value={newMember.role}
            onChange={(e)=>
              setNewMember({...newMember,role:e.target.value})
            }
            className="rounded-lg bg-slate-800 p-3 text-white"
          >
            <option>Leader</option>
            <option>Member</option>
          </select>

          <button
            onClick={() => createMember(clan.id)}
            className="rounded-lg bg-green-500 p-3 font-bold text-black"
          >
            Create Member
          </button>

        </div>
      )}

          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 text-left">
                <th className="py-3 text-sky-400">Name</th>
                <th className="py-3 text-sky-400">Power</th>
                <th className="py-3 text-sky-400">Role</th>
                <th className="py-3 text-sky-400">Action</th>
              </tr>
            </thead>

            <tbody>
              {clan.members.map((member) => (
                <tr
                  key={member.id}
                  className="border-b border-white/10"
                >
                  <td className="py-3">
                  {editing === member.id ? (
                    <input
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          name: e.target.value,
                        })
                      }
                      className="w-full rounded-lg bg-slate-800 p-2 text-white"
                    />
                  ) : (
                    <span className="text-white">{member.name}</span>
                  )}
                </td>
                  <td className="py-3">
                    {editing === member.id ? (
                      <input
                        type="number"
                        value={formData.power}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            power: e.target.value,
                          })
                        }
                        className="w-full rounded-lg bg-slate-800 p-2 text-sky-400"
                      />
                    ) : (
                      <span className="text-sky-400">
                        {member.power}
                      </span>
                    )}
                  </td>

                  <td className="py-3">
                  {editing === member.id ? (
                    <select
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          role: e.target.value,
                        })
                      }
                      className="rounded-lg bg-slate-800 p-2 text-white"
                    >
                      <option>Leader</option>
                      <option>Member</option>
                    </select>
                  ) : (
                    <span className="text-white">{member.role}</span>
                  )}
                </td>

                  <td className="py-3">
                  {editing === member.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveMember(clan.id, member.id)}
                        className="rounded-lg bg-green-500 px-4 py-2 font-bold text-black"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditing(null)}
                        className="rounded-lg bg-red-500 px-4 py-2 font-bold text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditing(member.id);

                        setFormData({
                          name: member.name,
                          id: member.id,
                          power: member.power,
                          role: member.role,
                        });
                      }}
                      className="rounded-lg bg-sky-500 px-4 py-2 font-bold text-black"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteMember(clan.id, member.id)}
                      className="rounded-lg bg-red-500 px-4 py-2 font-bold text-white"
                    >
                      Delete
                    </button>
                  </div>
                                    )}
                </td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>
      ))}
    </div>
  );
}

export default ClanManager;
