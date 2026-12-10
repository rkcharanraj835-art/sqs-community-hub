import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

import { navigation } from "../../data/navigation";
import { useAuth } from "../../hooks/useAuth";
import { signInWithGoogle, signOutUser } from "../../services/authService";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const menuButton = useRef(null);
  const mobileMenu = useRef(null);
  const { user, authError } = useAuth();
  const location = useLocation();
  const visibleNavigation = user
    ? [...navigation, { name: "Feed", path: "/feed" }]
    : navigation;

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const trigger = menuButton.current;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButton.current?.focus();
      }
      if (event.key === "Tab") {
        const focusable = mobileMenu.current?.querySelectorAll(
          'a[href], button:not(:disabled)'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    mobileMenu.current?.querySelector("a, button")?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      trigger?.focus();
    };
  }, [isOpen]);

  async function handleSignIn() {
    setAuthMessage("");
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Google sign-in could not be started.", error);
      setAuthMessage(error.message || "Sign-in could not be started. Please try again.");
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthMessage("");
    setAuthBusy(true);
    try {
      await signOutUser();
    } catch (error) {
      console.error("Sign-out could not be completed.", error);
      setAuthMessage("Sign-out could not be completed. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  const renderAuthAction = (mobile = false) => {
    if (user) {
      return (
        <div className={mobile ? "grid gap-3" : "flex items-center gap-3"}>
          <Link
            to="/dashboard"
            className="border border-white/15 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:border-sky-300/50 hover:text-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            My dashboard
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={authBusy}
            className="border border-red-400/30 bg-red-400/10 px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-400/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300 disabled:cursor-wait disabled:opacity-60"
          >
            {authBusy ? "Please wait…" : "Sign out"}
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={handleSignIn}
        disabled={authBusy}
        className="bg-sky-300 px-4 py-2.5 text-sm font-bold text-[#080b12] transition hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 disabled:cursor-wait disabled:opacity-60"
      >
        {authBusy ? "Connecting…" : "Sign in with Google"}
      </button>
    );
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#080b12]/95 px-4 backdrop-blur-xl sm:px-7">
        <div className="mx-auto max-w-7xl">
          <div className="flex min-h-[76px] items-center justify-between gap-3">
            <Link
              to="/"
              className="flex min-w-0 items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
              aria-label="Square Squad Community Hub home"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center bg-sky-300 text-xs font-black tracking-tight text-[#080b12]"
              >
                SQS
              </span>
              <span className="min-w-0">
                <span className="block truncate font-orbitron text-base font-bold tracking-wide text-[#f2f5ff] sm:text-lg">
                  SQUARE SQUAD
                </span>
                <span className="block text-[9px] uppercase tracking-[0.2em] text-sky-300">
                  Mech Arena / Community
                </span>
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
              {visibleNavigation.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `border-b-2 px-2 py-3 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 ${
                      isActive
                        ? "border-sky-300 text-[#f2f5ff]"
                        : "border-transparent text-slate-300 hover:text-sky-100"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>

            <div className="hidden items-center gap-3 xl:flex">
              {renderAuthAction()}
            </div>

            <button
              ref={menuButton}
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-[#f2f5ff] transition hover:border-sky-300/60 hover:text-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 xl:hidden"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsOpen((open) => !open)}
            >
              {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 px-3 pb-6 pt-24 backdrop-blur-sm xl:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div
            ref={mobileMenu}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="mx-auto max-h-full max-w-lg overflow-y-auto border border-white/10 bg-[#111827] p-5 shadow-2xl"
          >
            <nav aria-label="Mobile navigation" className="grid gap-1">
              {visibleNavigation.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 ${
                      isActive ? "bg-sky-300 text-slate-950" : "text-slate-200 hover:bg-white/5"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>

            <div className="mt-5 border-t border-white/10 pt-5">
              {renderAuthAction(true)}
            </div>

            {(authMessage || authError) && (
              <p role="alert" className="mt-4 text-sm text-amber-200">
                {authMessage || authError}
              </p>
            )}
          </div>
        </div>
      )}

      {!isOpen && authMessage && (
        <p
          role="alert"
          className="fixed right-4 top-24 z-50 max-w-sm rounded-xl border border-red-300/20 bg-[#111827] px-4 py-3 text-sm text-red-200 shadow-xl"
        >
          {authMessage}
        </p>
      )}
    </>
  );
}

export default Navbar;
