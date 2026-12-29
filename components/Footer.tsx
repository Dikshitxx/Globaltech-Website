import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import SocialIcon from "@/components/ui/social-icon";
import NewsletterForm from "@/components/newsletter/NewsletterForm";
import { contactDetails } from "@/data/contact";
import { footerCompanyLinks, footerContact, footerServiceLinks, footerTrainingLinks } from "@/data/footer";
import { getFooterCmsPages } from "@/lib/public-content";
import { readContactSettings } from "@/lib/site-settings";

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 20 20"
    >
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function ColumnTitle({ children }: { children: ReactNode }) {
  return (
    <>
      <h2 className="mb-2.5 text-[21px] font-bold leading-tight tracking-[-0.035em] text-white">
        {children}
      </h2>
      <span
        aria-hidden="true"
        className="mb-5 block h-[2px] w-7 rounded-full bg-[#1685E8]"
      />
    </>
  );
}

function FooterLinks({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-[9px] p-0 text-[15px] leading-[1.45] text-[#D2D9E8]">
      {links.map((link) => (
        <li key={link.label}>
          <Link
            className="inline-flex min-h-11 min-w-11 items-center text-inherit no-underline transition-colors duration-150 hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none lg:inline lg:min-h-0 lg:min-w-0"
            href={link.href}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function Footer() {
  await connection();
  const [contact, cmsPages] = await Promise.all([readContactSettings(), getFooterCmsPages()] as const);
  const byKind = new Map(cmsPages.filter((page) => page.kind !== "CUSTOM").map((page) => [page.kind, page]));
  const companyLinks = footerCompanyLinks.flatMap((link) => {
    if (link.href === "/blogs") {
      const page = byKind.get("BLOG");
      return page ? [{ label: page.title, href: "/blogs" }] : [];
    }
    if (link.href === "/faq") {
      const page = byKind.get("FAQ");
      return page ? [{ label: page.title, href: "/faq" }] : [];
    }
    return [link];
  });
  const extraPages = cmsPages
    .filter((page) => page.kind === "CUSTOM" || page.kind === "CONTACT")
    .map((page) => ({ label: page.title, href: page.kind === "CUSTOM" ? `/${page.slug}` : "/contact" }));
  const phoneHref = `tel:${contact.phone.replace(/[^+\d]/g, "")}`;
  const socials = [
    { label: "Facebook", href: contact.facebook },
    { label: "Instagram", href: contact.instagram },
    { label: "TikTok", href: contact.tiktok },
    { label: "YouTube", href: contact.youtube },
    ...contactDetails.socials.filter((social) => social.label === "X"),
  ].filter((social) => social.href);
  const hours = contact.hours.split(/\s*,\s*/).filter(Boolean);
  return (
    <footer className="relative isolate overflow-hidden bg-[#050C22] text-white">
      <div className="relative z-10 mx-auto max-w-[1510px] px-6 pb-6 pt-14 sm:px-8 sm:pt-16 xl:px-0">
        <div aria-label="Stay connected" className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <section className="min-w-0 rounded-2xl border border-[#1B2947] bg-[#0A1530] p-5 sm:p-6">
            <h2 className="mb-2 mt-0 text-xl font-bold tracking-[-0.025em] text-white">Worked with us?</h2>
            <p className="mb-4 mt-0 text-sm leading-6 text-[#D2D9E8]">Share your experience working with GlobalTech.</p>
            <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF]" href="/testimonials/submit?origin=footer">
              Share your experience <span aria-hidden="true">→</span>
            </Link>
          </section>
          <section className="min-w-0 rounded-2xl border border-[#1B2947] bg-[#0A1530] p-5 sm:p-6">
            <h2 className="mb-3 mt-0 text-xl font-bold tracking-[-0.025em] text-white">Subscribe to our newsletter</h2>
            <NewsletterForm />
          </section>
        </div>
        <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          <section className="min-w-0">
            <Link
              aria-label="GlobalTech home"
              className="mb-5 inline-flex items-center text-white no-underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7FB0FF]"
              href="/"
            >
              <Image
                alt=""
                aria-hidden="true"
                className="h-auto w-[190px]"
                height={112}
                src="/images/globaltech-logo.png"
                width={520}
              />
            </Link>

            <p className="mb-6 max-w-[300px] text-[16px] leading-[1.8] text-[#D2D9E8]">
              Innovating today for a smarter, more connected tomorrow.
            </p>

            <a
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#D2D9E8] no-underline transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none lg:min-h-10"
              href={`mailto:${contact.email}`}
            >
              {contact.email}
            </a>

            <p className="mb-3 mt-5 text-sm font-semibold text-white">
              Follow GlobalTech
            </p>
            <ul aria-label="Social media" className="m-0 flex list-none gap-2 p-0">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    aria-label={`Follow GlobalTech on ${social.label}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#334363] text-[#D2D9E8] no-underline transition-colors hover:border-[#7FB0FF] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none"
                    href={social.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <SocialIcon label={social.label} />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <nav aria-label="Company" className="min-w-0">
            <ColumnTitle>Company</ColumnTitle>
            <FooterLinks links={[...companyLinks, ...extraPages]} />
          </nav>

          <nav
            aria-label="Services"
            className="min-w-0"
          >
            <ColumnTitle>Services</ColumnTitle>
            <FooterLinks links={footerServiceLinks} />
          </nav>

          <nav aria-label="Training and careers" className="min-w-0">
            <ColumnTitle>Training &amp; Careers</ColumnTitle>
            <FooterLinks links={footerTrainingLinks} />
          </nav>

          <section className="min-w-0">
            <ColumnTitle>Contact</ColumnTitle>

            <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] leading-6 text-[#D2D9E8]">
              <li className="font-semibold text-white">
                {footerContact.companyName}
              </li>
              <li>
                <a
                  className="inline-flex min-h-11 min-w-11 items-center gap-3 text-inherit no-underline transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none lg:min-h-0 lg:min-w-0"
                  href={`mailto:${contact.email}`}
                >
                  <svg
                    aria-hidden="true"
                    className="h-[19px] w-[19px] shrink-0 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <rect height="15" rx="2" width="19" x="2.5" y="4.5" />
                    <path d="m3.5 6 8 6 8-6" />
                  </svg>
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  className="inline-flex min-h-11 min-w-11 items-center gap-3 text-inherit no-underline transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none lg:min-h-0 lg:min-w-0"
                  href={contact.mapUrl || "/contact#contact-info"}
                  rel="noreferrer"
                  target="_blank"
                >
                  <svg
                    aria-hidden="true"
                    className="h-[19px] w-[19px] shrink-0 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {contact.address}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <svg
                  aria-hidden="true"
                  className="mt-1 h-[19px] w-[19px] shrink-0 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path d="M7 3.5 4.7 4.8a2 2 0 0 0-.9 2.4c1.7 4.7 5.3 8.3 10 10a2 2 0 0 0 2.4-.9l1.3-2.3-4-2-1.5 1.7a12 12 0 0 1-5.1-5.1l1.7-1.5-2-3.6Z" />
                </svg>
                <ul className="m-0 flex list-none flex-wrap gap-x-3 p-0">
                  <li>
                    <a className="inline-flex min-h-9 items-center text-inherit no-underline transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none" href={phoneHref}>
                      {contact.phone}
                    </a>
                  </li>
                </ul>
              </li>
              <li className="flex items-start gap-3">
                <svg
                  aria-hidden="true"
                  className="mt-1 h-[19px] w-[19px] shrink-0 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span className="grid">{hours.map((line) => <span key={line}>{line}</span>)}</span>
              </li>
            </ul>

            <Link
              className="group mt-6 inline-flex min-h-[48px] items-center justify-center gap-3 rounded-full border border-[#5574AE] px-6 text-sm font-semibold text-white no-underline transition-[background-color,border-color,transform] duration-150 hover:-translate-y-px hover:border-[#7FB0FF] hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none"
              href={footerContact.ctaHref}
            >
              Contact Us
              <ArrowIcon className="h-[17px] w-[17px] transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
          </section>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#1B2947] pt-5 text-sm text-[#D2D9E8] sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">&copy; {new Date().getFullYear()} GlobalTech. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link className="text-inherit no-underline hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF]" href="/privacy-policy">Privacy Policy</Link>
            <Link className="text-inherit no-underline hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF]" href="/terms-of-service">Terms of Service</Link>
          </nav>
        </div>
        <div className="mt-3 flex justify-end">
          <a aria-label="Back to top" className="inline-grid h-11 w-11 place-items-center rounded-full bg-[#14254A] text-white no-underline transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-[#1C3464] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7FB0FF] motion-reduce:transition-none" href="#top">
            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 19V5m-7 7 7-7 7 7" /></svg>
          </a>
        </div>
      </div>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[145px] w-full"
        preserveAspectRatio="none"
        viewBox="0 0 1672 160"
      >
        <g fill="none" stroke="#087BEE" strokeWidth="0.8">
          <path d="M-20 40c145 34 145 118 324 104 167-13 211-77 405-52 164 22 189 72 348 50 201-27 278-116 635-91" opacity=".14" />
          <path d="M-20 48c143 34 153 119 326 106 160-12 218-74 402-50 164 22 192 70 350 49 197-26 284-115 632-90" opacity=".17" />
          <path d="M-20 56c142 34 160 119 329 108 153-10 225-72 399-48 164 21 195 68 352 48 193-25 291-114 629-89" opacity=".2" />
          <path d="M-20 64c140 34 167 120 331 110 146-9 232-69 396-46 164 22 198 66 354 47 189-23 298-113 625-87" opacity=".24" />
          <path d="M-20 72c139 34 175 121 334 112 138-8 239-67 393-44 164 21 201 64 356 46 185-22 305-112 621-86" opacity=".28" />
          <path d="M-20 80c137 34 183 121 336 114 131-7 246-64 390-42 165 21 205 62 358 44 181-20 312-110 617-84" opacity=".32" />
          <path d="M-20 88c136 34 191 122 339 116 123-5 253-62 388-40 164 21 208 59 360 42 177-19 319-108 613-82" opacity=".35" />
          <path d="M-20 96c134 34 199 122 341 118 116-3 260-59 385-38 165 21 212 57 362 40 173-18 326-106 609-80" opacity=".39" />
          <path d="M-20 104c133 34 207 123 344 120 108-2 267-56 382-36 165 21 215 55 364 39 169-17 333-104 605-78" opacity=".43" />
          <path d="M-20 112c131 34 215 124 346 122 101-1 274-54 379-34 165 20 218 52 366 37 165-16 340-103 602-76" opacity=".47" />
          <path d="M-20 120c130 34 223 124 349 124 93 0 281-51 376-32 165 20 221 50 368 35 161-15 347-100 598-74" opacity=".52" />
        </g>
      </svg>
    </footer>
  );
}
