import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

import { auth } from "../../firebase/firebase";
import { isAllowedAdmin } from "../../services/adminAccess";

import Sidebar from "../../components/admin/Sidebar";
import Dashboard from "../../components/admin/Dashboard";
import ClanManager from "../../components/admin/ClanManager";
import EventManager from "../../components/admin/EventManager";
import GalleryManager from "../../components/admin/GalleryManager";
import MemberManager from "../../components/admin/members/MemberManager";

function Admin() {
  const [page, setPage] = useState("dashboard");
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!active) return;
      if (!isAllowedAdmin(user)) {
        if (user) {
          signOut(auth).catch((error) => {
            console.error("Unable to sign out an unauthorized admin account.", error);
          });
        }
        setLoading(false);
        navigate("/admin", { replace: true });
        return;
      }
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [navigate]);

  if (loading) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080b12] text-lg text-white" role="status" aria-live="polite">
      Checking admin access…
    </div>
  );
}

  return (
    <div className="flex min-h-screen flex-col bg-[#080b12] lg:flex-row">
      <Sidebar page={page} setPage={setPage} />

      <main className="min-w-0 flex-1 overflow-y-auto">
        {page === "dashboard" && <Dashboard />}

        {page === "clans" && <ClanManager />}

        {page === "events" && <EventManager />}

        {page === "gallery" && <GalleryManager />}

        {page === "members" && <MemberManager />}
      </main>
    </div>
  );
}

export default Admin;
