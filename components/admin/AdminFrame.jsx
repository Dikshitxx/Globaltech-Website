"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Menu, Moon, Sun, X } from "lucide-react";
import { NAV_COOKIE, THEME_COOKIE, remember } from "@/lib/admin/preferences";
import Navigation from "./Navigation";
import ProfileMenu from "./ProfileMenu";
import TableLabels from "./TableLabels";
import AdminToaster from "./AdminToaster";
import { AccessProvider } from "./AccessContext";

const MOBILE = "(max-width: 1023px)";

/** Admin chrome: sidebar (collapsible on wide screens, a drawer on phones), header bar and theme.
 * Initial theme and sidebar state come from cookies read on the server, so the first paint is final. */
export default function AdminFrame({
  user,
  access,
  theme: initialTheme,
  collapsed: initialCollapsed,
  children,
}) {
  const [theme, setTheme] = useState(initialTheme);
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [drawer, setDrawer] = useState(false);
  const [mobile, setMobile] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const seen = useRef(JSON.stringify(access));
  const burgerRef = useRef(null);
  const drawerWasOpen = useRef(false);
  seen.current = JSON.stringify(access);

  // Role and permission changes made elsewhere (another admin, another tab) show up when this tab
  // regains focus or within a minute: the server is authoritative, this only refreshes the UI.
  useEffect(() => {
    let busy = false;
    async function check() {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const res = await fetch("/api/v1/admin/access", { cache: "no-store", credentials: "same-origin" });
        if (res.status === 401 || res.status === 403) return router.refresh();
        if (res.ok && JSON.stringify((await res.json()).access) !== seen.current) router.refresh();
      } catch {
        /* offline: try again later */
      } finally {
        busy = false;
      }
    }
    const timer = setInterval(check, 60_000);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [router]);

  useEffect(() => {
    const media = window.matchMedia(MOBILE);
    const sync = () => {
      setMobile(media.matches);
      if (!media.matches) setDrawer(false);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => setDrawer(false), [path]);
  useEffect(() => {
    if (!drawer) {
      if (drawerWasOpen.current) burgerRef.current?.focus();
      drawerWasOpen.current = false;
      return undefined;
    }
    drawerWasOpen.current = true;
    const sidebar = document.getElementById("ops-sidebar");
    const focusable = Array.from(
      sidebar?.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [],
    );
    focusable[0]?.focus();
    const key = (event) => {
      if (event.key === "Escape") {
        setDrawer(false);
        return;
      }
      if (event.key !== "Tab" || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.documentElement.style.overflow;
    document.addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [drawer]);
  // Pages outside .ops (toasts, the document background) follow the admin theme while it is mounted.
  useEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
    return () => delete document.documentElement.dataset.adminTheme;
  }, [theme]);

  function toggleNav() {
    if (mobile) return setDrawer((v) => !v);
    const next = !collapsed;
    setCollapsed(next);
    remember(NAV_COOKIE, next ? "collapsed" : "expanded");
  }
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    remember(THEME_COOKIE, next);
  }
  return (
    <AccessProvider value={access}>
    <div
      className="ops"
      data-theme={theme}
      data-nav={collapsed ? "collapsed" : "expanded"}
      data-drawer={drawer || undefined}
    >
      <div className="ops-frame">
        <Navigation collapsed={collapsed} drawer={drawer} id="ops-sidebar" />
        <button
          type="button"
          className="ops-backdrop"
          aria-label="Close navigation"
          tabIndex={-1}
          onClick={() => setDrawer(false)}
        />
        <div className="ops-content">
          <header className="ops-top">
            <button
              type="button"
              ref={burgerRef}
              className="ops-iconbtn ops-burger"
              onClick={toggleNav}
              aria-controls="ops-sidebar"
              aria-expanded={mobile ? drawer : !collapsed}
              aria-label={
                mobile
                  ? drawer
                    ? "Close navigation"
                    : "Open navigation"
                  : collapsed
                    ? "Expand sidebar"
                    : "Collapse sidebar"
              }
            >
              {drawer ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </button>
            <span className="ops-top-brand" aria-hidden>
              <Image src="/images/globaltech-logo.png" alt="" width={132} height={24} />
            </span>
            <div className="ops-top-tools">
              <button
                type="button"
                className="ops-iconbtn"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                title={theme === "dark" ? "Light theme" : "Dark theme"}
              >
                {theme === "dark" ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
              </button>
              <ProfileMenu user={user} />
            </div>
          </header>
          <main className="ops-main">
            {children}
            <TableLabels />
          </main>
          <AdminToaster />
        </div>
      </div>
    </div>
    </AccessProvider>
  );
}
