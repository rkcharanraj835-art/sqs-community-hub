import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";

import { navigation } from "../../data/navigation";
import { useAuth } from "../../hooks/useAuth";
import { signInWithGoogle, signOutUser } from "../../services/authService";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

// Chamfered corner gives the logo tile a plating / mech-panel feel.
const chamfer = {
  clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
};

const MENU_ID = "mobile-navigation";

// The mobile dropdown uses the native Popover API (top layer, light dismiss,
// Escape to close). Browsers without it fall back to plain React state.
const supportsPopover =
  typeof HTMLElement !== "undefined" && "popover" in HTMLElement.prototype;

/*
  Modern CSS for the dropdown, kept in one place so Tailwind needs no config:
  - @starting-style + allow-discrete transitions animate the popover in AND out
  - :has() locks page scroll while the menu is open
  - dvh units keep the panel inside the visible area on mobile browsers
*/
const menuCss = `
.sqs-menu {
  position: fixed;
  inset: auto;
  top: calc(76px + env(safe-area-inset-top, 0px));
  left: 0;
  right: 0;
  margin: 0;
  width: 100%;
  max-width: none;
  max-height: calc(100dvh - 76px - env(safe-area-inset-top, 0px));
  padding: 0;
  border: 0;
  border-bottom: 1px solid rgb(255 255 255 / 0.1);
  overflow-y: auto;
  overscroll-behavior: contain;
  color: inherit;
  background: rgb(13 19 32 / 0.96);
  backdrop-filter: blur(20px);
  box-shadow: 0 24px 48px -12px rgb(0 0 0 / 0.6);
}

.sqs-menu[popover] {
  opacity: 0;
  transform: translateY(-14px);
  transform-origin: top center;
  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    overlay 0.25s allow-discrete,
    display 0.25s allow-discrete;
}
.sqs-menu[popover]:popover-open {
  opacity: 1;
  transform: none;
}
@starting-style {
  .sqs-menu[popover]:popover-open {
    opacity: 0;
    transform: translateY(-14px);
  }
}

.sqs-menu[popover]::backdrop {
  background: rgb(0 0 0 / 0);
  backdrop-filter: blur(0);
  transition:
    background 0.25s ease,
    backdrop-filter 0.25s ease,
    overlay 0.25s allow-discrete,
    display 0.25s allow-discrete;
}
.sqs-menu[popover]:popover-open::backdrop {
  background: rgb(0 0 0 / 0.55);
  backdrop-filter: blur(4px);
}
@starting-style {
  .sqs-menu[popover]:popover-open::backdrop {
    background: rgb(0 0 0 / 0);
    backdrop-filter: blur(0);
  }
}

/* Staggered tile entrance, one orchestrated moment on open */
.sqs-menu[popover] .sqs-item {
  opacity: 0;
  transform: translateY(-8px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.sqs-menu[popover]:popover-open .sqs-item {
  opacity: 1;
  transform: none;
  transition-delay: calc(60ms + var(--i, 0) * 35ms);
}
@starting-style {
  .sqs-menu[popover]:popover-open .sqs-item {
    opacity: 0;
    transform: translateY(-8px);
  }
}

html:has(.sqs-menu:popover-open) {
  overflow: hidden;
}

@media (min-width: 1280px) {
  .sqs-menu { display: none !important; }
}

@media (prefers-reduced-motion: reduce) {
  .sqs-menu[popover],
  .sqs-menu[popover]::backdrop,
  .sqs-menu[popover] .sqs-item {
    transition: none !important;
  }
}
`;

function Avatar({ user, size = "h-9 w-9" }) {
  const label = user?.displayName || user?.email || "Account";
  const initial = label.trim().charAt(0).toUpperCase();

  if (user?.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt=""
        referrerPolicy="no-referrer"
        className={`${size} shrink-0 rounded-full object-cover ring-2 ring-sky-300/40`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-sky-300 text-sm font-bold text-[#080b12]`}
    >
      {initial}
    </span>
  );
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const menuButton = useRef(null);
  const menu = useRef(null);
  const accountWrap = useRef(null);

  const { user, authError } = useAuth();
  const location = useLocation();

  const visibleNavigation = user
    ? [...navigation, { name: "Feed", path: "/feed" }]
    : navigation;

  const errorText = authMessage || authError;

  const closeMenu = useCallback(() => {
    const el = menu.current;
    if (supportsPopover) {
      if (el?.matches(":popover-open")) el.hidePopover();
    } else {
      setIsOpen(false);
    }
  }, []);

  // The button toggles the popover natively through its popovertarget
  // attribute (set here so it works on any React version).
  const setMenuButton = (el) => {
    menuButton.current = el;
    if (el && supportsPopover) el.setAttribute("popovertarget", MENU_ID);
  };

  // Keep React state in sync with the popover (icon + aria-expanded).
  useEffect(() => {
    const el = menu.current;
    if (!el || !supportsPopover) return undefined;

    const onToggle = (event) => {
      const open = event.newState === "open";
      setIsOpen(open);
      if (open) el.querySelector("a[href], button:not(:disabled)")?.focus();
    };

    el.addEventListener("toggle", onToggle);
    return () => el.removeEventListener("toggle", onToggle);
  }, []);

  // Close menus whenever the route changes.
  useEffect(() => {
    closeMenu();
    setAccountOpen(false);
  }, [location.pathname, closeMenu]);

  // Switch the header from transparent to frosted once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Never leave the dropdown open after resizing up to desktop.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const onChange = (event) => {
      if (event.matches) closeMenu();
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [closeMenu]);

  // Desktop account menu: close on outside click and Escape.
  useEffect(() => {
    if (!accountOpen) return undefined;

    const onPointerDown = (event) => {
      if (!accountWrap.current?.contains(event.target)) setAccountOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setAccountOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountOpen]);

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
      setAccountOpen(false);
      closeMenu();
    } catch (error) {
      console.error("Sign-out could not be completed.", error);
      setAuthMessage("Sign-out could not be completed. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  // Close the dropdown when keyboard focus moves somewhere outside it.
  function handleMenuBlur(event) {
    if (!supportsPopover) return;
    const next = event.relatedTarget;
    if (next && !menu.current?.contains(next) && next !== menuButton.current) closeMenu();
  }

  const signInButton = (fullWidth = false) => (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={authBusy}
      className={`${fullWidth ? "w-full" : ""} min-h-11 rounded-lg bg-sky-300 px-5 text-sm font-bold text-[#080b12] transition hover:bg-sky-200 disabled:cursor-wait disabled:opacity-60 ${focusRing}`}
    >
      {authBusy ? "Connecting…" : "Sign in with Google"}
    </button>
  );

  return (
    <>
      <style>{menuCss}</style>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 motion-reduce:transition-none ${
          scrolled || isOpen
            ? "border-b border-white/10 bg-[#080b12]/90 backdrop-blur-xl"
            : "border-b border-transparent bg-[#080b12]/60 backdrop-blur-md"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-7">
          {/* Brand */}
          <Link
            to="/"
            className={`flex min-w-0 items-center gap-3 rounded-md ${focusRing}`}
            aria-label="Square Squad Community Hub home"
          >
            <span
              aria-hidden="true"
              style={chamfer}
              className="flex h-10 w-10 shrink-0 items-center justify-center bg-sky-300 text-xs font-black tracking-tight text-[#080b12]"
            >
              SQS
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-orbitron text-base font-bold tracking-wide text-[#f2f5ff] sm:text-lg">
                SQUARE SQUAD
              </span>
              <span className="block truncate text-xs text-sky-300">Mech Arena community</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
            {visibleNavigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${focusRing} ${
                    isActive
                      ? "bg-sky-300/15 text-sky-200"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Desktop account area */}
          <div className="hidden items-center xl:flex">
            {user ? (
              <div ref={accountWrap} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className={`flex min-h-11 items-center gap-2 rounded-full border border-white/15 py-1 pl-1 pr-3 text-sm font-medium text-slate-100 transition hover:border-sky-300/50 ${focusRing}`}
                >
                  <Avatar user={user} />
                  <span className="max-w-[9rem] truncate">
                    {user.displayName?.split(" ")[0] || "Account"}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    size={16}
                    className={`transition-transform motion-reduce:transition-none ${accountOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    aria-label="Account"
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-2xl"
                  >
                    <Link
                      to="/dashboard"
                      role="menuitem"
                      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-100 transition hover:bg-white/5 ${focusRing}`}
                    >
                      <LayoutDashboard aria-hidden="true" size={18} />
                      My dashboard
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      disabled={authBusy}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-red-200 transition hover:bg-red-400/10 disabled:cursor-wait disabled:opacity-60 ${focusRing}`}
                    >
                      <LogOut aria-hidden="true" size={18} />
                      {authBusy ? "Please wait…" : "Sign out"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              signInButton()
            )}
          </div>

          {/* Mobile menu button */}
          <button
            ref={setMenuButton}
            type="button"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 text-[#f2f5ff] transition hover:border-sky-300/60 hover:text-sky-200 xl:hidden ${focusRing}`}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls={MENU_ID}
            onClick={() => {
              if (!supportsPopover) setIsOpen((open) => !open);
            }}
          >
            {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Mobile dropdown: a native popover that drops down from the header */}
      <div
        ref={menu}
        id={MENU_ID}
        aria-label="Mobile navigation"
        className="sqs-menu"
        onBlur={handleMenuBlur}
        {...(supportsPopover ? { popover: "auto" } : { hidden: !isOpen })}
      >
        <div
          className="p-4"
          style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
        >
          <nav aria-label="Mobile navigation">
            <ul className="grid grid-cols-2 gap-2">
              {visibleNavigation.map((item, index) => (
                <li key={item.path} className="sqs-item" style={{ "--i": index }}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex min-h-14 items-center rounded-xl border px-4 text-base font-medium transition-colors ${focusRing} ${
                        isActive
                          ? "border-sky-300 bg-sky-300 text-slate-950"
                          : "border-white/10 bg-white/[0.04] text-slate-100 active:bg-white/10"
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div
            className="sqs-item mt-4 border-t border-white/10 pt-4"
            style={{ "--i": visibleNavigation.length }}
          >
            {errorText && (
              <p role="alert" className="mb-3 text-sm text-amber-200">
                {errorText}
              </p>
            )}

            {user ? (
              <div className="grid gap-3">
                <div className="flex items-center gap-3">
                  <Avatar user={user} size="h-10 w-10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {user.displayName || "Signed in"}
                    </p>
                    {user.email && (
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/dashboard"
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 text-sm font-semibold text-white transition hover:border-sky-300/50 hover:text-sky-200 ${focusRing}`}
                  >
                    <LayoutDashboard aria-hidden="true" size={18} />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={authBusy}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-400/10 text-sm font-semibold text-red-200 transition hover:bg-red-400/20 disabled:cursor-wait disabled:opacity-60 ${focusRing}`}
                  >
                    <LogOut aria-hidden="true" size={18} />
                    {authBusy ? "Please wait…" : "Sign out"}
                  </button>
                </div>
              </div>
            ) : (
              signInButton(true)
            )}
          </div>
        </div>
      </div>

      {/* Error toast when the dropdown is closed (covers desktop sign-in errors too) */}
      {!isOpen && errorText && (
        <p
          role="alert"
          className="fixed right-4 top-24 z-50 max-w-[calc(100vw-2rem)] rounded-xl border border-red-300/20 bg-[#111827] px-4 py-3 text-sm text-red-200 shadow-xl sm:max-w-sm"
        >
          {errorText}
        </p>
      )}
    </>
  );
}

export default Navbar;