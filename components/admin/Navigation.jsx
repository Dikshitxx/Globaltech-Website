"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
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
import { adminSections } from "@/lib/admin/navigation";
import { useCan } from "./AccessContext";
import Image from "next/image";

const icons = {
  products: Archive,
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
    // Built from live permissions: modules the account can't open are not shown.
    keys = Object.keys(directory).filter((k) => !directory[k].parent && can(resourcePermission(k, "list"))),
    // A page that lives under another (Complete Looks under Products) highlights its parent.
    current = directory[section]?.parent || section,
    allowedSections = adminSections.filter((s) => can(s.need)),
    content = allowedSections.filter((s) => s.group === "Content"),
    sales = allowedSections.filter((s) => s.group === "Sales"),
    admin = allowedSections.filter((s) => s.group !== "Content" && s.group !== "Sales");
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
  const item = (href, Icon, label, current) => (
    <Link key={href} href={href} aria-current={current ? "page" : undefined} {...tipProps(label)}>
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
        {item("/admin", Gauge, can("dashboard.view") ? "Overview" : "Home", section === "")}
        {["Merchandising", "Fulfillment", "Publishing"].map((group) => {
          const list = keys.filter((k) => directory[k].group === group);
          return list.length ? (
            <div key={group} role="group" aria-label={group}>
              <p className="ops-label" aria-hidden>
                <span className="ops-nav-text">{group}</span>
              </p>
              {list.map((k) => item(`/admin/${k}`, icons[k], directory[k].name, current === k))}
            </div>
          ) : null;
        })}
        {sales.length > 0 && (
          <div role="group" aria-label="Sales">
            <p className="ops-label" aria-hidden>
              <span className="ops-nav-text">Sales</span>
            </p>
            {sales.map((s) => item(s.href, icons[s.icon], s.name, `/admin/${section}` === s.href))}
          </div>
        )}
        {content.length > 0 && (
          <div role="group" aria-label="Content">
            <p className="ops-label" aria-hidden>
              <span className="ops-nav-text">Content</span>
            </p>
            {content.map((s) => item(s.href, icons[s.icon], s.name, `/admin/${section}` === s.href))}
          </div>
        )}
        {admin.length > 0 && (
          <div role="group" aria-label="Administration">
            <p className="ops-label" aria-hidden>
              <span className="ops-nav-text">Administration</span>
            </p>
            {admin.map((s) => item(s.href, icons[s.icon], s.name, `/admin/${section}` === s.href))}
          </div>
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
