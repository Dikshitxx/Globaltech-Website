"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  BriefcaseBusiness,
  FilePen,
  HelpCircle,
  Inbox,
  Newspaper,
  Settings2,
  FolderTree,
  Gauge,
  Home,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
  Star,
  UserCheck,
  UserCog,
} from "lucide-react";
import { directory } from "@/lib/admin/directory";
import { resourcePermission } from "@/lib/admin/permissions";
import { adminSections, resourceNavigation } from "@/lib/admin/navigation";
import { useCan } from "./AccessContext";
import Image from "next/image";

const icons = {
  products: Archive,
  services: BriefcaseBusiness,
  categories: FolderTree,
  sections: Layers,
  banners: ImageIcon,
  staff: UserCog,
  roles: ShieldCheck,
  assignments: UserCheck,
  pages: FilePen,
  blog: Newspaper,
  faqs: HelpCircle,
  messages: Inbox,
  reviews: Star,
  settings: Settings2,
};

/** Admin sidebar. Collapsed it shows icons only; labels stay in the accessibility tree and a
 * tooltip names each icon on hover or keyboard focus. */
export default function Navigation({ collapsed, id }) {
  const path = usePathname(),
    section = path.split("/")[2] || "",
    can = useCan(),
    // A page that lives under another (Complete Looks under Products) highlights its parent.
    current = directory[section]?.parent || section,
    // Keep the sidebar limited to the explicitly selected corporate CMS resources.
    resources = resourceNavigation
      .filter(({ key }) => directory[key] && !directory[key].parent && can(resourcePermission(key, "list")))
      .map(({ key, name, purpose, icon }) => ({
        href: `/admin/${key}`,
        active: current === key,
        icon,
        name,
        purpose,
      })),
    allowedSections = adminSections.filter((s) => can(s.need)),
    sectionItems = (group) =>
      allowedSections
        .filter((s) => s.group === group)
        .map((s) => ({
          href: s.href,
          active: `/admin/${section}` === s.href,
          icon: s.icon,
          name: s.sidebarName || s.name,
          purpose: s.sidebarPurpose,
        })),
    websiteSections = sectionItems("Website Management"),
    groups = [
      {
        name: "WEBSITE MANAGEMENT",
        items: [
          ...resources.slice(0, 2),
          ...websiteSections.filter((entry) => entry.href === "/admin/services"),
          ...resources.slice(2),
          ...websiteSections.filter((entry) => entry.href !== "/admin/services"),
        ],
      },
      { name: "COMMUNICATION", items: sectionItems("Communication") },
      { name: "CONFIGURATION", items: sectionItems("Configuration") },
      { name: "ADMINISTRATION", items: sectionItems("Administration") },
    ];
  const [tip, setTip] = useState(null);
  const tipProps = (label) => ({
    onMouseEnter: (e) => show(e, label),
    onFocus: (e) => show(e, label),
    onMouseLeave: () => setTip(null),
    onBlur: () => setTip(null),
  });
  function show(e, label) {
    // Only the collapsed desktop rail needs tooltips (the drawer and expanded rail show labels).
    if (!collapsed || window.matchMedia("(max-width: 1199px)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ label, top: r.top + r.height / 2, left: r.right + 10 });
  }
  const item = (href, Icon, label, isCurrent, purpose) => (
    <Link
      key={href}
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      title={purpose}
      {...tipProps(label)}
    >
      <Icon aria-hidden />
      <span className="ops-nav-text">{label}</span>
    </Link>
  );
  return (
    <aside className="ops-nav" id={id} aria-label="Admin sidebar">
      <div className="ops-id">
        <span className="ops-idmark">
          <Image src="/images/globaltech-logo.png" alt="" width={29} height={29} />
        </span>
        <div className="ops-nav-text">
          <b>GLOBALTECH</b>
          <small>ADMIN PANEL</small>
        </div>
      </div>
      <nav className="ops-desktop" aria-label="Admin directory" onScroll={() => setTip(null)}>
        <div role="group" aria-label="OVERVIEW">
          <p className="ops-label" aria-hidden>
            <span className="ops-nav-text">OVERVIEW</span>
          </p>
          {item("/admin", Gauge, "Dashboard", section === "")}
        </div>
        {groups.map(({ name, items }) =>
          items.length ? (
            <div key={name} role="group" aria-label={name}>
              <p className="ops-label" aria-hidden>
                <span className="ops-nav-text">{name}</span>
              </p>
              {items.map((entry) => item(entry.href, icons[entry.icon], entry.name, entry.active, entry.purpose))}
            </div>
          ) : null,
        )}
        {item("/", Home, "View storefront", false)}
      </nav>
      {tip && (
        <span className="ops-tip" role="tooltip" style={{ top: tip.top, left: tip.left }}>
          {tip.label}
        </span>
      )}
    </aside>
  );
}
