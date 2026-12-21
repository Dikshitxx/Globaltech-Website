"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type MenuKey = "about" | "services" | "products" | "resources";
type MenuEntry = {
  title: string;
  description: string;
  icon: "company" | "team" | "service" | "cloud" | "product" | "resource";
  href?: string;
};

const menus: Record<MenuKey, { title: string; entries: MenuEntry[] }> = {
  about: {
    title: "About GlobalTech",
    entries: [
      {
        title: "Company Overview",
        description: "Learn about Globaltech and the work we do.",
        icon: "company",
        href: "/about",
      },
      {
        title: "Meet Our Team",
        description: "Meet the people behind Globaltech.",
        icon: "team",
        href: "/about/team",
      },
      {
        title: "Testimonials",
        description: "Hear from the people we work with.",
        icon: "team",
        href: "/testimonials",
      },
    ],
  },
  services: {
    title: "Services",
    entries: [
      {
        title: "Software Development",
        description: "Software for your business workflows.",
        icon: "service",
        href: "/services",
      },
      {
        title: "Web Development",
        description: "Websites and applications for your business.",
        icon: "service",
        href: "/services",
      },
      {
        title: "Mobile App Development",
        description: "Mobile tools for customers and teams.",
        icon: "service",
        href: "/services",
      },
      {
        title: "Cloud Computing",
        description: "Cloud platforms and computing services.",
        icon: "cloud",
        href: "/services",
      },
      {
        title: "Web Hosting & Domain",
        description: "Hosting and domain services for your website.",
        icon: "product",
        href: "/services",
      },
      {
        title: "IT Infrastructure",
        description: "Infrastructure and technology support.",
        icon: "product",
        href: "/services",
      },
      {
        title: "API Integration",
        description: "Connect applications and business systems.",
        icon: "service",
        href: "/services",
      },
      {
        title: "Accounting Consultancy",
        description: "Guidance for accounting workflows.",
        icon: "product",
        href: "/services",
      },
    ],
  },
  products: {
    title: "Products",
    entries: [
      { title: "OMS Accounting", description: "Accounting management.", icon: "product" },
      { title: "OMS Payroll", description: "Payroll management.", icon: "product" },
      { title: "OMS CRM", description: "Customer relationship management.", icon: "product" },
      { title: "OMS POS", description: "Point-of-sale management.", icon: "product" },
      { title: "OMS F&B", description: "Food and beverage management.", icon: "product" },
      { title: "OMS LAB", description: "Laboratory management.", icon: "product" },
      { title: "OMS Fixed Assets", description: "Fixed asset management.", icon: "product" },
      { title: "Hospital Manager", description: "Hospital management.", icon: "product" },
      { title: "E-Commerce", description: "Online commerce tools.", icon: "product" },
      { title: "Smart Salesman", description: "Sales tools for teams.", icon: "product" },
    ],
  },
  resources: {
    title: "Resources",
    entries: [
      {
        title: "Blog / News",
        description: "Ideas and perspectives from GlobalTech.",
        icon: "resource",
        href: "/blogs",
      },
      { title: "Product Documentation", description: "Documentation for GlobalTech products.", icon: "resource" },
      { title: "User Guides", description: "Step-by-step product guidance.", icon: "resource" },
      {
        title: "FAQs",
        description: "Answers to common questions.",
        icon: "resource",
        href: "/faq",
      },
      { title: "Case Studies", description: "Examples of customer projects.", icon: "resource" },
    ],
  },
};

const navLinkStyles =
  "relative inline-flex min-h-11 w-full items-center justify-start gap-1 px-2 text-[15px] font-medium text-[#0F172A] no-underline transition-colors duration-150 after:absolute after:bottom-1 after:left-2 after:h-0.5 after:w-10 after:rounded-full after:bg-[#087BEE] after:opacity-0 after:transition-opacity after:content-[''] hover:text-[#087BEE] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-9 lg:w-auto lg:justify-center lg:px-0 lg:text-[13px] lg:after:bottom-0 lg:after:left-0 lg:after:w-full";

const menuPanelWidths: Record<MenuKey, string> = {
  about: "lg:w-[min(380px,calc(100vw-32px))]",
  services: "lg:w-[min(700px,calc(100vw-32px))]",
  products: "lg:w-[min(680px,calc(100vw-32px))]",
  resources: "lg:w-[min(560px,calc(100vw-32px))]",
};

function MenuIcon({ name }: { name: MenuEntry["icon"] }) {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
      viewBox="0 0 24 24"
    >
      {name === "cloud" ? (
        <path d="M7.2 18.5h10.1a4.2 4.2 0 0 0 .4-8.4 6 6 0 0 0-11.5-.5 4.5 4.5 0 0 0 1 8.9Z" />
      ) : name === "resource" ? (
        <>
          <path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v13H7a2 2 0 0 1-2-2V4.5Z" />
          <path d="M8 8h7M8 11.5h7M8 15h5" />
        </>
      ) : name === "team" ? (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19v-1.5a5.5 5.5 0 0 1 11 0V19h-11Zm12-7.5a3 3 0 1 0-1.2-5.8M16 14a4.8 4.8 0 0 1 4.5 5" />
        </>
      ) : name === "product" ? (
        <>
          <rect height="15" rx="2" width="16" x="4" y="4.5" />
          <path d="M8 8h8M8 12h3m2.5 0H16M8 16h8" />
        </>
      ) : name === "company" ? (
        <>
          <path d="M4 20V8l8-4 8 4v12H4Z" />
          <path d="M8 10h1m3 0h1m3 0h1M8 14h1m3 0h1m3 0h1M10 20v-3h4v3" />
        </>
      ) : (
        <>
          <rect height="12" rx="1.5" width="17" x="3.5" y="4" />
          <path d="M2.5 19.5h19M9 16v3.5m6-3.5v3.5" />
        </>
      )}
    </svg>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const isAboutRoute =
    pathname === "/about" ||
    pathname.startsWith("/about/") ||
    pathname === "/testimonials";
  const [openDropdown, setOpenDropdown] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavigationHidden, setIsNavigationHidden] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const dropdownTriggerRefs = useRef<Record<MenuKey, HTMLButtonElement | null>>({
    about: null,
    services: null,
    products: null,
    resources: null,
  });

  useEffect(() => {
    let previousScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - previousScrollY;

      setIsScrolled(currentScrollY > 20);

      if (mobileOpen || currentScrollY <= 72) {
        setIsNavigationHidden(false);
      } else if (scrollDifference > 5) {
        setIsNavigationHidden(true);
        setOpenDropdown(null);
      } else if (scrollDifference < -5) {
        setIsNavigationHidden(false);
      }

      previousScrollY = currentScrollY;
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const closeNavigation = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setIsNavigationHidden(false);
  };

  const toggleDropdown = (menu: MenuKey) => {
    setOpenDropdown((current) => (current === menu ? null : menu));
  };

  const openOnHover = (menu: MenuKey) => {
    if (window.matchMedia("(hover: hover)").matches && !mobileOpen) {
      setOpenDropdown(menu);
    }
  };

  const closeOnLeave = (menu: MenuKey) => {
    if (!mobileOpen) {
      setOpenDropdown((current) => (current === menu ? null : current));
    }
  };

  const isEntryActive = (entry: MenuEntry) =>
    Boolean(
      entry.href &&
        (pathname === entry.href || pathname.startsWith(`${entry.href}/`)),
    );

  const renderMenu = (menu: MenuKey) => {
    const isOpen = openDropdown === menu;
    const { title, entries } = menus[menu];
    const panelAlignment =
      menu === "resources"
        ? "lg:right-0 lg:left-auto"
        : "lg:left-1/2 lg:-translate-x-1/2";
    const panelState = isOpen
      ? "block lg:visible lg:pointer-events-auto lg:translate-y-0 lg:opacity-100"
      : "hidden lg:block lg:invisible lg:pointer-events-none lg:translate-y-2 lg:opacity-0";

    return (
      <div
        aria-hidden={!isOpen}
        className={`static box-border w-full min-w-0 max-w-full border-0 border-t border-[#DCE5F0] bg-transparent p-2 lg:absolute lg:top-[calc(100%+8px)] lg:z-[60] lg:max-w-[calc(100vw-32px)] lg:overflow-visible lg:rounded-2xl lg:border lg:bg-white lg:p-3.5 lg:shadow-[0_18px_45px_rgba(15,23,42,0.13)] lg:transition-[opacity,transform,visibility] lg:duration-150 ${menuPanelWidths[menu]} ${panelAlignment} ${panelState}`}
        id={`${menu}-dropdown`}
      >
        <div className="flex items-center justify-between px-1 pb-2 pt-1 lg:px-1 lg:pb-3">
          <p className="m-0 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
            {title}
          </p>
          {menu === "services" && (
            <Link
              className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#087BEE] no-underline hover:text-[#0564C7] lg:min-h-0"
              href="/services"
              onClick={closeNavigation}
            >
              View all services
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
                viewBox="0 0 16 16"
              >
                <path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" />
              </svg>
            </Link>
          )}
        </div>
        <ul
          className={`grid min-w-0 grid-cols-1 gap-1 p-0 lg:grid-cols-2 ${menu === "about" ? "lg:grid-cols-1" : ""}`}
        >
          {entries.map((entry) => {
            const entryActive = isEntryActive(entry);
            const iconColor =
              menu === "products"
                ? "bg-[#E9F8FF] text-[#0B8DBB]"
                : menu === "resources"
                  ? "bg-[#F0EFFF] text-[#5C62CF]"
                  : "bg-[#EAF3FF] text-[#087BEE]";
            const entryClasses = `grid min-h-14 min-w-0 grid-cols-[36px_minmax(0,1fr)] items-center gap-2.5 rounded-xl p-2 text-[#0F172A] no-underline transition-colors duration-150 lg:min-h-[62px] lg:grid-cols-[40px_minmax(0,1fr)] lg:gap-3 ${entry.href ? "hover:bg-[#F5F8FC]" : "cursor-default opacity-70"} ${entryActive ? "bg-[#F5F8FC] text-[#087BEE]" : ""}`;
            const content = (
              <>
                <span
                  className={`grid h-9 w-9 place-items-center rounded-[10px] lg:h-10 lg:w-10 lg:rounded-xl ${iconColor}`}
                >
                  <MenuIcon name={entry.icon} />
                </span>
                <span className="grid min-w-0 gap-1">
                  <strong className="text-[13px] font-semibold leading-tight">
                    {entry.title}
                  </strong>
                  <small className="text-sm leading-[1.4] text-[#64748B] lg:text-[11px]">
                    {entry.description}
                  </small>
                </span>
              </>
            );

            return (
              <li className="min-w-0 list-none" key={entry.title}>
                {entry.href ? (
                  <Link
                    aria-current={entryActive ? "page" : undefined}
                    className={`${entryClasses} focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]`}
                    href={entry.href}
                    onClick={closeNavigation}
                  >
                    {content}
                  </Link>
                ) : (
                  <div aria-disabled="true" className={entryClasses}>
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  const menuToggleButton = (menu: MenuKey, label: string) => (
    <button
      aria-controls={`${menu}-dropdown`}
      aria-expanded={openDropdown === menu}
      aria-label={openDropdown === menu ? `Close ${label} menu` : `Open ${label} menu`}
      className="grid h-11 w-11 cursor-pointer place-items-center border-0 bg-transparent text-[#0F172A] hover:text-[#087BEE] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:h-9 lg:w-5"
      onClick={(event) => {
        if (mobileOpen || event.detail === 0) {
          toggleDropdown(menu);
        } else {
          setOpenDropdown(menu);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setOpenDropdown(menu);
        }
      }}
      ref={(node) => {
        dropdownTriggerRefs.current[menu] = node;
      }}
      type="button"
    >
      <svg
        aria-hidden="true"
        className={`h-1.5 w-[9px] fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.4] transition-transform duration-150 ${openDropdown === menu ? "rotate-180 text-[#087BEE]" : ""}`}
        viewBox="0 0 10 6"
      >
        <path d="m1.25 1.25 3.75 3.5 3.75-3.5" />
      </svg>
    </button>
  );

  const menuItem = (menu: MenuKey, label: string, href?: string) => (
    <li
      className="relative w-full lg:w-auto after:absolute after:inset-x-[-10px] after:top-full after:h-3 after:content-[''] max-lg:after:hidden"
      key={menu}
      onMouseEnter={() => openOnHover(menu)}
      onMouseLeave={() => closeOnLeave(menu)}
    >
      {href ? (
        <div className="grid grid-cols-[minmax(0,1fr)_44px] items-center lg:inline-flex lg:grid-cols-none">
          <Link
            aria-current={pathname === href ? "page" : undefined}
            className={`${navLinkStyles} cursor-pointer ${pathname === href || openDropdown === menu ? "text-[#087BEE] after:opacity-100" : ""}`}
            href={href}
            onClick={closeNavigation}
          >
            {label}
          </Link>
          {menuToggleButton(menu, label)}
        </div>
      ) : (
        <button
          aria-controls={`${menu}-dropdown`}
          aria-expanded={openDropdown === menu}
          className={`${navLinkStyles} ${openDropdown === menu || menus[menu].entries.some(isEntryActive) ? "text-[#087BEE] after:opacity-100" : ""} lg:gap-1`}
          onClick={(event) => {
            if (mobileOpen || event.detail === 0) {
              toggleDropdown(menu);
            } else {
              setOpenDropdown(menu);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpenDropdown(menu);
            }
          }}
          ref={(node) => {
            dropdownTriggerRefs.current[menu] = node;
          }}
          type="button"
        >
          {label}
          <svg
            aria-hidden="true"
            className={`h-1.5 w-[9px] shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.4] transition-transform duration-150 ${openDropdown === menu ? "rotate-180" : ""}`}
            viewBox="0 0 10 6"
          >
            <path d="m1.25 1.25 3.75 3.5 3.75-3.5" />
          </svg>
        </button>
      )}
      {renderMenu(menu)}
    </li>
  );

  const navSurface = isScrolled
    ? "border-white/85 bg-white/75 shadow-[0_10px_28px_rgba(8,123,238,0.09)]"
    : pathname === "/"
      ? "border-white/85 bg-white/60 shadow-[0_8px_26px_rgba(8,123,238,0.08)]"
      : "border-white/85 bg-white/82 shadow-[0_8px_26px_rgba(8,123,238,0.08)]";

  return (
    <header
      className={`sticky top-0 z-50 flex min-h-16 items-center bg-transparent px-4 py-2 transition-transform duration-300 ease-out motion-reduce:transition-none lg:min-h-[88px] lg:px-[clamp(20px,3vw,40px)] lg:py-3 ${isNavigationHidden ? "-translate-y-[calc(100%+20px)]" : "translate-y-0"} ${pathname === "/" ? "-mb-16 lg:-mb-[88px]" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpenDropdown(null);
          setMobileOpen(false);
          if (mobileOpen) {
            menuToggleRef.current?.focus();
          } else if (openDropdown) {
            dropdownTriggerRefs.current[openDropdown]?.focus();
          }
        }
      }}
    >
      <nav
        aria-label="Main navigation"
        className={`relative mx-auto grid min-h-12 w-full max-w-[1240px] min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center rounded-[20px] border px-3 py-1 backdrop-blur-[18px] transition-[background-color,border-color,box-shadow] duration-200 lg:min-h-16 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:rounded-[30px] lg:px-7 ${navSurface}`}
        onBlur={(event) => {
          if (
            event.relatedTarget instanceof Node &&
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            setOpenDropdown(null);
          }
        }}
        onMouseLeave={() => {
          if (!mobileOpen) setOpenDropdown(null);
        }}
      >
        <Link
          aria-label="GlobalTech home"
          className="inline-flex min-h-11 min-w-0 items-center justify-self-start gap-2 text-[#0F172A] no-underline lg:min-h-0"
          href="/"
          onClick={closeNavigation}
        >
          <span
            aria-hidden="true"
            className="relative block h-7 w-7 shrink-0 overflow-hidden lg:h-[30px] lg:w-[30px] [&_img]:absolute [&_img]:-left-[31px] [&_img]:-top-[18px] [&_img]:h-[90px] [&_img]:w-[90px] [&_img]:max-w-none [&_img]:object-contain"
          >
            <Image alt="" height={200} src="/image.png" width={200} />
          </span>
          <span className="inline-flex items-baseline text-[16px] font-bold leading-none tracking-[-0.045em] lg:text-[17px]">
            <span className="text-[#0F172A]">Global</span>
            <span className="text-[#087BEE]">Tech</span>
          </span>
        </Link>

        <ul
          className={`absolute inset-x-0 top-[calc(100%+8px)] z-50 ${mobileOpen ? "flex" : "hidden"} box-border max-h-[calc(100dvh-84px)] min-w-0 flex-col gap-0 overflow-y-auto rounded-2xl border border-[#DCE5F0] bg-white p-3 shadow-[0_18px_45px_rgba(15,23,42,0.13)] lg:static lg:col-start-2 lg:row-auto lg:flex lg:max-h-none lg:flex-row lg:items-center lg:justify-center lg:gap-[clamp(14px,1.7vw,24px)] lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          id="primary-navigation"
        >
          <li className="w-full list-none lg:w-auto">
            <Link
              aria-current={pathname === "/" ? "page" : undefined}
              className={`${navLinkStyles} ${pathname === "/" ? "text-[#087BEE] after:opacity-100" : ""}`}
              href="/"
              onClick={closeNavigation}
            >
              Home
            </Link>
          </li>
          <li
            className="relative w-full list-none after:absolute after:inset-x-[-10px] after:top-full after:h-3 after:content-[''] max-lg:after:hidden lg:w-auto"
            onMouseEnter={() => openOnHover("about")}
            onMouseLeave={() => closeOnLeave("about")}
          >
            <div className="grid grid-cols-[minmax(0,1fr)_44px] items-center lg:inline-flex lg:grid-cols-none">
              <Link
                aria-current={pathname === "/about" ? "page" : undefined}
                className={`${navLinkStyles} ${isAboutRoute || openDropdown === "about" ? "text-[#087BEE] after:opacity-100" : ""}`}
                href="/about"
                onClick={closeNavigation}
              >
                About
              </Link>
              <button
                aria-controls="about-dropdown"
                aria-expanded={openDropdown === "about"}
                aria-label={openDropdown === "about" ? "Close About menu" : "Open About menu"}
                className="grid h-11 w-11 place-items-center border-0 bg-transparent text-[#0F172A] hover:text-[#087BEE] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:h-9 lg:w-5"
                onClick={(event) => {
                  if (mobileOpen || event.detail === 0) {
                    toggleDropdown("about");
                  } else {
                    setOpenDropdown("about");
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setOpenDropdown("about");
                  }
                }}
                ref={(node) => {
                  dropdownTriggerRefs.current.about = node;
                }}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className={`h-1.5 w-[9px] fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.4] transition-transform duration-150 ${openDropdown === "about" ? "rotate-180 text-[#087BEE]" : ""}`}
                  viewBox="0 0 10 6"
                >
                  <path d="m1.25 1.25 3.75 3.5 3.75-3.5" />
                </svg>
              </button>
            </div>
            {renderMenu("about")}
          </li>
          {menuItem("services", "Services", "/services")}
          {menuItem("products", "Products")}
          <li className="w-full list-none lg:w-auto">
            <Link
              aria-current={pathname === "/clients" ? "page" : undefined}
              className={`${navLinkStyles} cursor-pointer ${pathname === "/clients" ? "text-[#087BEE] after:opacity-100" : ""}`}
              href="/clients"
              onClick={closeNavigation}
            >
              Clients
            </Link>
          </li>
          <li className="w-full list-none lg:w-auto">
            <span
              aria-disabled="true"
              className={`${navLinkStyles} cursor-default text-[#64748B] after:hidden hover:text-[#64748B]`}
            >
              Careers
            </span>
          </li>
          {menuItem("resources", "Resources")}
          <li className="mt-2 block w-full list-none px-2 pt-2 lg:hidden">
            <Link
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#087BEE] px-4 text-xs font-semibold text-white no-underline transition-colors hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
              href="/#contact"
              onClick={closeNavigation}
            >
              Contact Us
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
                viewBox="0 0 16 16"
              >
                <path d="M2.4 8h10.2M8.5 3.8 12.7 8l-4.2 4.2" />
              </svg>
            </Link>
          </li>
        </ul>

        <div className="col-start-2 flex items-center justify-self-end gap-3 lg:col-start-3">
          <span
            aria-hidden="true"
            className="hidden h-9 w-9 place-items-center text-[#0F172A] lg:grid"
          >
            <svg
              className="h-[17px] w-[17px] fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]"
              viewBox="0 0 24 24"
            >
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m15.5 15.5 4.2 4.2" />
            </svg>
          </span>
          <Link
            className="hidden min-h-12 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-[13px] font-semibold leading-none text-white no-underline transition-[background-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:bg-[#0564C7] hover:shadow-[0_5px_12px_rgba(8,123,238,0.18)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] lg:inline-flex"
            href="/#contact"
            onClick={closeNavigation}
          >
            Contact Us
            <svg
              aria-hidden="true"
              className="h-3.5 w-3.5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
              viewBox="0 0 16 16"
            >
              <path d="M2.4 8h10.2M8.5 3.8 12.7 8l-4.2 4.2" />
            </svg>
          </Link>
          <button
            aria-controls="primary-navigation"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="grid h-11 w-11 place-items-center rounded-[10px] border border-white/70 bg-white/35 text-[#0F172A] transition-colors hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:hidden"
            onClick={() => {
              setMobileOpen((open) => !open);
              setOpenDropdown(null);
              setIsNavigationHidden(false);
            }}
            ref={menuToggleRef}
            type="button"
          >
            {mobileOpen ? (
              <svg
                aria-hidden="true"
                className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-width:1.7]"
                viewBox="0 0 24 24"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-width:1.7]"
                viewBox="0 0 24 24"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
