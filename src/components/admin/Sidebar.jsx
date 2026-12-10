import { signOut } from "firebase/auth";
import toast from "react-hot-toast";
import { auth } from "../../firebase/firebase";

const menus = [
  { id: "dashboard", title: "Dashboard" },
  { id: "members", title: "Members" },
  { id: "clans", title: "Clan manager" },
  { id: "events", title: "Events" },
  { id: "gallery", title: "Gallery" },
];

function Sidebar({ page, setPage }) {
  async function handleLogout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Admin sign-out failed.", error);
      toast.error("Sign-out failed. Please try again.");
    }
  }

  return (
    <aside className="w-full shrink-0 border-b border-white/10 bg-[#0B1120] p-4 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:p-6">
      <h1 className="mb-4 text-xl font-bold text-sky-200 lg:mb-8 lg:text-2xl">SQS Admin</h1>
      <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {menus.map((menu) => (
          <button
            key={menu.id}
            type="button"
            onClick={() => setPage(menu.id)}
            aria-current={page === menu.id ? "page" : undefined}
            className={`shrink-0 rounded-xl px-4 py-3 text-left text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 lg:w-full ${
              page === menu.id
                ? "bg-sky-300 text-slate-950"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            {menu.title}
          </button>
        ))}
      </nav>
      <button
        type="button"
        onClick={handleLogout}
        className="mt-3 rounded-xl border border-red-300/20 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-300/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-200 lg:mt-8 lg:w-full"
      >
        Sign out
      </button>
    </aside>
  );
}

export default Sidebar;
