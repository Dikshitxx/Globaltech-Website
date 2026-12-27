"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, KeyRound, LogOut, ShieldPlus, UserCheck, UserPlus, UserRound } from "lucide-react";
import { request } from "./client";
import { toast } from "./toast";
import Avatar from "./Avatar";
import { useAccess, useCan } from "./AccessContext";

/** Avatar button with a Profile / Logout menu (WAI-ARIA menu button pattern). */
export default function ProfileMenu({ user }) {
  const router = useRouter();
  const can = useCan(),
    access = useAccess();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrap = useRef(null),
    trigger = useRef(null),
    menu = useRef(null);
  const id = useId();
  const items = () => [...(menu.current?.querySelectorAll('[role="menuitem"]') || [])];

  useEffect(() => {
    if (!open) return undefined;
    items()[0]?.focus();
    const outside = (e) => {
      if (!wrap.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close(focus = true) {
    setOpen(false);
    if (focus) trigger.current?.focus();
  }
  function onMenuKey(e) {
    const list = items(),
      at = list.indexOf(document.activeElement);
    const go = (i) => list[(i + list.length) % list.length]?.focus();
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") close(false);
    else return;
    if (e.key !== "Tab") e.preventDefault();
  }
  async function logout() {
    setBusy(true);
    try {
      await request("auth/logout", "POST", {});
      router.replace("/admin/login");
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
    }
  }
  const name = `${user.firstName} ${user.lastName}`.trim();
  return (
    <div className="ops-profile" ref={wrap}>
      <button
        ref={trigger}
        type="button"
        className="ops-profile-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <Avatar user={user} />
        <span className="ops-profile-name">
          <b>{name}</b>
          <small>{access.superAdmin ? "Super Admin" : access.role || "No role"}</small>
        </span>
        <ChevronDown size={15} aria-hidden className="ops-profile-caret" />
      </button>
      {open && (
        <div
          className="ops-menu"
          role="menu"
          id={id}
          aria-label="Account"
          ref={menu}
          onKeyDown={onMenuKey}
        >
          <div className="ops-menu-head" role="none">
            <b>{name}</b>
            <small>{user.email}</small>
          </div>
          {[
            ["/admin/profile", UserRound, "Edit Profile", true],
            ["/admin/profile/password", KeyRound, "Change Password", true],
            ["/admin/staff/new", UserPlus, "Create Admin Staff", can("staff.create")],
            ["/admin/roles/new", ShieldPlus, "Create Roles", can("roles.create")],
            [
              "/admin/assignments",
              UserCheck,
              "Assign Role to Admin Staff",
              can("assignments.view") && ["assignments.assign", "assignments.change", "assignments.remove"].some(can),
            ],
          ]
            .filter(([, , , show]) => show)
            .map(([href, Icon, label]) => (
              <Link key={href} role="menuitem" href={href} tabIndex={-1} onClick={() => setOpen(false)}>
                <Icon size={16} aria-hidden /> {label}
              </Link>
            ))}
          <hr className="ops-menu-sep" role="separator" />
          <button role="menuitem" type="button" tabIndex={-1} disabled={busy} onClick={logout}>
            <LogOut size={16} aria-hidden /> {busy ? "Signing out…" : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}
