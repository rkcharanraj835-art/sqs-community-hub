import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import toast from "react-hot-toast";

import { db } from "../../../firebase/firebase";
import MemberCard from "./MemberCard";
import MemberForm from "./MemberForm";

const emptyMember = {
  ign: "",
  name: "",
  role: "Member",
  favoriteMech: "",
  image: "",
};

function cleanMember(member) {
  return Object.fromEntries(Object.entries(emptyMember).map(([key]) => [
    key,
    typeof member[key] === "string" ? member[key].trim() : member[key],
  ]));
}

function MemberManager() {
  const [members, setMembers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [newMember, setNewMember] = useState(emptyMember);
  const [formData, setFormData] = useState(emptyMember);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const snapshot = await getDocs(collection(db, "members"));
      setMembers(snapshot.docs.map((memberDoc) => ({
        firestoreId: memberDoc.id,
        ...memberDoc.data(),
      })));
    } catch (error) {
      console.error("Unable to load admin member records.", error);
      setLoadError(true);
      toast.error("Member records could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMembers(); }, [loadMembers]);

  async function addMember() {
    const member = cleanMember(newMember);
    if (!member.ign) {
      toast.error("Add the player's in-game name first.");
      return;
    }
    try {
      const newDocument = await addDoc(collection(db, "members"), member);
      setMembers((current) => [...current, { firestoreId: newDocument.id, ...member }]);
      setNewMember(emptyMember);
      setShowAdd(false);
      toast.success("Member added.");
    } catch (error) {
      console.error("Unable to add member record.", error);
      toast.error("Member could not be added. Please try again.");
    }
  }

  async function saveMember(firestoreId) {
    const member = cleanMember(formData);
    if (!member.ign) {
      toast.error("Add the player's in-game name first.");
      return;
    }
    try {
      await updateDoc(doc(db, "members", firestoreId), member);
      setMembers((current) => current.map((item) => (
        item.firestoreId === firestoreId ? { ...item, ...member } : item
      )));
      setEditing(null);
      setFormData(emptyMember);
      toast.success("Member updated.");
    } catch (error) {
      console.error("Unable to update member record.", error);
      toast.error("Member could not be updated. Please try again.");
    }
  }

  async function deleteMember(firestoreId) {
    if (!window.confirm("Delete this member?")) return;
    try {
      await deleteDoc(doc(db, "members", firestoreId));
      setMembers((current) => current.filter((member) => member.firestoreId !== firestoreId));
      toast.success("Member deleted.");
    } catch (error) {
      console.error("Unable to delete member record.", error);
      toast.error("Member could not be deleted. Please try again.");
    }
  }

  return (
    <section className="min-w-0 p-5 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-white sm:text-4xl">Member manager</h1>
        <button
          type="button"
          onClick={() => { setShowAdd(true); setEditing(null); setNewMember(emptyMember); }}
          className="rounded-xl bg-sky-300 px-5 py-3 font-bold text-slate-950 hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-100"
        >
          Add member
        </button>
      </div>

      {showAdd && (
        <MemberForm
          member={newMember}
          setMember={setNewMember}
          onSubmit={addMember}
          onCancel={() => setShowAdd(false)}
          submitText="Create member"
        />
      )}

      {editing && (
        <MemberForm
          member={formData}
          setMember={setFormData}
          onSubmit={() => saveMember(editing)}
          onCancel={() => setEditing(null)}
          submitText="Save changes"
        />
      )}

      {loading && <p role="status" className="py-10 text-slate-300">Loading member records…</p>}
      {!loading && loadError && (
        <button type="button" onClick={loadMembers} className="rounded-xl border border-white/20 px-5 py-3 text-white">Try loading again</button>
      )}
      {!loading && !loadError && members.length === 0 && (
        <p className="rounded-2xl border border-white/10 p-8 text-slate-300">No member records have been added.</p>
      )}
      {!loading && !loadError && members.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => (
            <MemberCard
              key={member.firestoreId}
              member={member}
              onEdit={() => {
                setShowAdd(false);
                setEditing(member.firestoreId);
                setFormData(cleanMember(member));
              }}
              onDelete={() => deleteMember(member.firestoreId)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MemberManager;
