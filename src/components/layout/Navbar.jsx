import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BookOpen,
  Bot,
  Calculator,
  ChevronDown,
  Compass,
  Cpu,
  Crosshair,
  Home,
  Info,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Map as MapIcon,
  Menu,
  MessageSquare,
  Newspaper,
  Rss,
  Trophy,
  User,
  Users,
  Video,
  Wrench,
  X,
} from "lucide-react";

import { navigation } from "../../data/navigation";
import { useAuth } from "../../hooks/useAuth";
import { signOutUser } from "../../services/authService";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const MENU_ID = "mobile-navigation";
const HEADER_HEIGHT = 76;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";

const chamfer = {
  clipPath:
    "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
};

const chamferSmall = {
  clipPath:
    "polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 7px 100%, 0 calc(100% - 7px))",
};

const supportsPopover =
  typeof HTMLElement !== "undefined" && "popover" in HTMLElement.prototype;

// Icon is picked from the item's name or path, so no change is needed in
// data/navigation.js. Add `icon: SomeLucideIcon` to an item to override it.
const iconRules = [
  [/mech/, Bot],
  [/weapon/, Crosshair],
  [/pilot/, User],
  [/implant/, Cpu],
  [/calc/, Calculator],
  [/guide|learn|wiki|help/, BookOpen],
  [/news|blog|update|patch/, Newspaper],
  [/event|tournament|league|rank|leaderboard/, Trophy],
  [/team|squad|clan|member|player/, Users],
  [/feed/, Rss],
  [/video|stream|watch/, Video],
  [/discord|community|forum|chat/, MessageSquare],
  [/map/, MapIcon],
  [/tool|mod/, Wrench],
  [/about/, Info],
  [/contact|support/, LifeBuoy],
  [/home|^\s*\/\s*$/, Home],
];

function getIcon(item) {
  if (item.icon) return item.icon;

  const key = `${item.name} ${item.path}`.toLowerCase();
  const match = iconRules.find(([pattern]) => pattern.test(key));

  return match ? match[1] : Compass;
}

/* -------------------------------------------------------------------------- */
/*  Mobile dropdown styles (native popover + CSS-only motion)                 */
/* -------------------------------------------------------------------------- */

const menuCss = `
.sqs-menu {
  position: fixed;
  inset: auto;
  top: calc(${HEADER_HEIGHT}px + env(safe-area-inset-top, 0px));
  left: 0;
  right: 0;
  margin: 0;
  width: 100%;
  max-width: none;
  max-height: calc(100dvh - ${HEADER_HEIGHT}px - env(safe-area-inset-top, 0px));
  padding: 0;
  border: 0;
  border-bottom: 1px solid rgb(125 211 252 / 0.18);
  border-radius: 0 0 24px 24px;
  overflow-y: auto;
  overscroll-behavior: contain;
  color: inherit;
  background:
    radial-gradient(120% 60% at 50% -10%, rgb(56 189 248 / 0.14), transparent 60%),
    rgb(10 15 26 / 0.97);
  backdrop-filter: blur(24px);
  box-shadow: 0 30px 60px -14px rgb(0 0 0 / 0.7);
}

.sqs-menu[popover] {
  opacity: 0;
  transform: translateY(-16px) scale(0.985);
  transform-origin: top center;
  transition:
    opacity 0.26s ease,
    transform 0.26s cubic-bezier(0.2, 0.8, 0.2, 1),
    overlay 0.26s allow-discrete,
    display 0.26s allow-discrete;
}

.sqs-menu[popover]:popover-open {
  opacity: 1;
  transform: none;
}

@starting-style {
  .sqs-menu[popover]:popover-open {
    opacity: 0;
    transform: translateY(-16px) scale(0.985);
  }
}

.sqs-menu[popover]::backdrop {
  background: rgb(0 0 0 / 0);
  backdrop-filter: blur(0);
  transition:
    background 0.26s ease,
    backdrop-filter 0.26s ease,
    overlay 0.26s allow-discrete,
    display 0.26s allow-discrete;
}

.sqs-menu[popover]:popover-open::backdrop {
  background: rgb(0 0 0 / 0.6);
  backdrop-filter: blur(5px);
}

@starting-style {
  .sqs-menu[popover]:popover-open::backdrop {
    background: rgb(0 0 0 / 0);
    backdrop-filter: blur(0);
  }
}

/* Staggered tile entrance */
.sqs-menu[popover] .sqs-item {
  opacity: 0;
  transform: translateY(-10px) scale(0.94);
  transition: opacity 0.32s ease, transform 0.32s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.sqs-menu[popover]:popover-open .sqs-item {
  opacity: 1;
  transform: none;
  transition-delay: calc(70ms + var(--i, 0) * 32ms);
}

@starting-style {
  .sqs-menu[popover]:popover-open .sqs-item {
    opacity: 0;
    transform: translateY(-10px) scale(0.94);
  }
}

/* Lock page scroll while the menu is open */
html:has(.sqs-menu:popover-open) {
  overflow: hidden;
}

@media (min-width: 1280px) {
  .sqs-menu {
    display: none !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sqs-menu[popover],
  .sqs-menu[popover]::backdrop,
  .sqs-menu[popover] .sqs-item {
    transition: none !important;
  }
}
`;

/* -------------------------------------------------------------------------- */
/*  Small components                                                          */
/* -------------------------------------------------------------------------- */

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

// Icon in a chamfered box, matching the SQS brand mark
function IconBox({ icon: Icon, active }) {
  return (
    <span
      aria-hidden="true"
      style={chamferSmall}
      className={`flex h-11 w-11 items-center justify-center transition-colors ${
        active
          ? "bg-[#080b12]/85 text-sky-300"
          : "bg-sky-300/10 text-sky-300 group-active:bg-sky-300/25"
      }`}
    >
      <Icon size={22} strokeWidth={2} />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Navbar                                                                    */
/* -------------------------------------------------------------------------- */

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const menuButton = useRef(null);
  const menu = useRef(null);
  const accountWrap = useRef(null);
  const progressBar = useRef(null);

  const { user, authError } = useAuth();
  const location = useLocation();

  const visibleNavigation = user
    ? [...navigation, { name: "Feed", path: "/feed" }]
    : navigation;

  const closeMenu = useCallback(() => {
    const el = menu.current;

    if (supportsPopover) {
      if (el?.matches(":popover-open")) el.hidePopover();
    } else {
      setIsOpen(false);
    }
  }, []);

  const setMenuButton = (el) => {
    menuButton.current = el;

    if (el && supportsPopover) {
      el.setAttribute("popovertarget", MENU_ID);
    }
  };

  // Track native popover open/close
  useEffect(() => {
    const el = menu.current;
    if (!el || !supportsPopover) return undefined;

    const onToggle = (event) => {
      const open = event.newState === "open";
      setIsOpen(open);

      if (open) {
        el.querySelector("a[href], button:not(:disabled)")?.focus({
          preventScroll: true,
        });
      }
    };

    el.addEventListener("toggle", onToggle);
    return () => el.removeEventListener("toggle", onToggle);
  }, []);

  // Close menus after navigating
  useEffect(() => {
    closeMenu();
    setAccountOpen(false);
  }, [location.pathname, closeMenu]);

  // Header background + reading-progress line
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);

      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;

      if (progressBar.current) {
        progressBar.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [location.pathname]);

  // Close the mobile menu when the viewport becomes desktop-sized
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");

    const onChange = (event) => {
      if (event.matches) closeMenu();
    };

    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [closeMenu]);

  // Desktop account menu: click outside + Escape
  useEffect(() => {
    if (!accountOpen) return undefined;

    const onPointerDown = (event) => {
      if (!accountWrap.current?.contains(event.target)) {
        setAccountOpen(false);
      }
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

  async function handleSignOut() {
    setAuthBusy(true);

    try {
      await signOutUser();
      setAccountOpen(false);
      closeMenu();
    } catch (error) {
      console.error("Sign-out could not be completed.", error);
    } finally {
      setAuthBusy(false);
    }
  }

  function handleMenuBlur(event) {
    if (!supportsPopover) return;

    const next = event.relatedTarget;

    if (
      next &&
      !menu.current?.contains(next) &&
      next !== menuButton.current
    ) {
      closeMenu();
    }
  }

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
        <div
          className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-7"
          style={{ height: HEADER_HEIGHT }}
        >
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

              <span className="block truncate text-xs text-sky-300">
                Mech Arena community
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 xl:flex"
          >
            {visibleNavigation.map((item) => {
              const Icon = getIcon(item);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `group flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${focusRing} ${
                      isActive
                        ? "bg-sky-300/15 text-sky-200 shadow-[inset_0_-2px_0_0_theme(colors.sky.300)]"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <Icon
                    aria-hidden="true"
                    size={16}
                    className="hidden opacity-70 transition-opacity group-hover:opacity-100 2xl:block"
                  />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop account area */}
          <div className="hidden items-center xl:flex">
            {user && (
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
                    className={`transition-transform motion-reduce:transition-none ${
                      accountOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    aria-label="Account"
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-2xl"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.displayName || "Signed in"}
                      </p>

                      {user.email && (
                        <p className="truncate text-xs text-slate-400">
                          {user.email}
                        </p>
                      )}
                    </div>

                    <div className="my-1 h-px bg-white/10" />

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
            )}
          </div>

          {/* Mobile: avatar hint + menu button */}
          <div className="flex items-center gap-2 xl:hidden">
            {user && <Avatar user={user} size="h-9 w-9" />}

            <button
              ref={setMenuButton}
              type="button"
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-[#f2f5ff] transition ${focusRing} ${
                isOpen
                  ? "border-sky-300/70 bg-sky-300/15 text-sky-200"
                  : "border-white/15 hover:border-sky-300/60 hover:text-sky-200"
              }`}
              aria-label={
                isOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={isOpen}
              aria-controls={MENU_ID}
              onClick={() => {
                if (!supportsPopover) setIsOpen((open) => !open);
              }}
            >
              {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Scroll progress line */}
        <span
          ref={progressBar}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-sky-400 via-sky-300 to-cyan-200"
          style={{ transform: "scaleX(0)" }}
        />
      </header>

      {/* Mobile dropdown */}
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
          style={{
            paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))",
          }}
        >
          {/* Icon tiles */}
          <nav aria-label="Mobile navigation">
            <ul className="grid grid-cols-3 gap-2.5">
              {visibleNavigation.map((item, index) => {
                const Icon = getIcon(item);

                return (
                  <li
                    key={item.path}
                    className="sqs-item"
                    style={{ "--i": index }}
                  >
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `group flex min-h-[6rem] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-3 text-center text-[13px] font-semibold leading-tight transition active:scale-95 ${focusRing} ${
                          isActive
                            ? "border-sky-300 bg-sky-300 text-slate-950 shadow-[0_8px_24px_-8px_rgb(125_211_252/0.7)]"
                            : "border-white/10 bg-white/[0.04] text-slate-100 hover:border-sky-300/40"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <IconBox icon={Icon} active={isActive} />
                          <span className="line-clamp-2 break-words">
                            {item.name}
                          </span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Account card */}
          {user && (
            <div
              className="sqs-item mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3"
              style={{ "--i": visibleNavigation.length }}
            >
              <div className="flex items-center gap-3">
                <Avatar user={user} size="h-11 w-11" />

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-100">
                    {user.displayName || "Signed in"}
                  </p>

                  {user.email && (
                    <p className="truncate text-xs text-slate-400">
                      {user.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link
                  to="/dashboard"
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sky-300/30 bg-sky-300/10 text-sm font-semibold text-sky-100 transition active:scale-95 ${focusRing}`}
                >
                  <LayoutDashboard aria-hidden="true" size={18} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={authBusy}
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-400/10 text-sm font-semibold text-red-200 transition active:scale-95 disabled:cursor-wait disabled:opacity-60 ${focusRing}`}
                >
                  <LogOut aria-hidden="true" size={18} />
                  {authBusy ? "Please wait…" : "Sign out"}
                </button>
              </div>
            </div>
          )}

          <p
            className="sqs-item mt-4 text-center text-xs text-slate-500"
            style={{ "--i": visibleNavigation.length + 1 }}
          >
            Square Squad · Mech Arena community
          </p>
        </div>
      </div>

      {/* Authentication error */}
      {!isOpen && authError && (
        <p
          role="alert"
          className="fixed right-4 top-24 z-50 max-w-[calc(100vw-2rem)] rounded-xl border border-red-300/20 bg-[#111827] px-4 py-3 text-sm text-red-200 shadow-xl sm:max-w-sm"
        >
          {authError}
        </p>
      )}
    </>
  );
}

export default Navbar;