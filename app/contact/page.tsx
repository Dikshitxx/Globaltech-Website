import type { Metadata } from "next";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { Suspense } from "react";
import ContactFaq from "@/components/contact/contact-faq";
import ContactForm from "@/components/contact/contact-form";
import Footer from "@/components/layout/footer";
import SocialIcon from "@/components/ui/social-icon";
import { contactDetails } from "@/data/contact";
import { resolveContactTeam } from "@/data/contact-teams";
import { getPublicFaqs, getPublishedCmsPage } from "@/lib/public-content";
import { readContactSettings } from "@/lib/site-settings";
import { mapEmbedSrc } from "@/lib/site-settings.shared";
import { compatibilityProducts, type ProductSlug } from "@/data/products";
import { getPublishedProductBySlug, getPublishedProducts } from "@/lib/products";
import { getPublishedServices } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedCmsPage("CONTACT");
  return {
    title: page?.metaTitle || `${page?.title || "Contact GlobalTech"} | GlobalTech`,
    description: page?.metaDescription || "Contact GlobalTech about managed IT, software, cloud, security and business technology services.",
    keywords: page?.metaKeywords || undefined,
  };
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
      viewBox="0 0 16 16"
    >
      <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]" viewBox="0 0 20 20">
      <path d="M3.25 4.5h13.5v9.25H9l-4.5 3v-3H3.25V4.5Z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]" viewBox="0 0 20 20">
      <rect height="13.5" rx="2" width="14" x="3" y="4.5" />
      <path d="M6.5 2.75v3.5m7-3.5v3.5M3.5 8h13" />
    </svg>
  );
}

function ContactIcon({ kind }: { kind: "email" | "phone" | "location" | "hours" }) {
  const paths = {
    email: <><rect height="15" rx="2" width="19" x="2.5" y="4.5" /><path d="m3.5 6 8 6 8-6" /></>,
    phone: <><path d="M7 3.5 4.7 4.8a2 2 0 0 0-.9 2.4c1.7 4.7 5.3 8.3 10 10a2 2 0 0 0 2.4-.9l1.3-2.3-4-2-1.5 1.7a12 12 0 0 1-5.1-5.1l1.7-1.5-2-3.6Z" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    hours: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]"
      viewBox="0 0 24 24"
    >
      {paths[kind]}
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]" viewBox="0 0 24 24">
      <path d="M20.4 11.7a8.4 8.4 0 0 1-12.5 7.3L3.6 20l1.1-4.1a8.4 8.4 0 1 1 15.7-4.2Z" />
      <path d="M8.3 7.6c.3-.4.6-.4.9-.4h.5c.2 0 .4.1.5.4l.8 1.9c.1.2.1.4 0 .6l-.6.8c-.2.2-.2.4-.1.6.5.9 1.3 1.7 2.2 2.2.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.7-.1l1.8.9c.3.1.4.3.4.5 0 .4-.2 1.2-.8 1.7-.5.5-1.4.7-2.2.5-1-.2-2.4-.8-3.8-2.1a10 10 0 0 1-2.5-3.3c-.7-1.5-.2-2.7.2-3.2Z" />
    </svg>
  );
}

type ContactSearchParams = Promise<{
  team?: string | string[];
  item?: string | string[];
  product?: string | string[];
}>;

async function ContactFormForTeam({ searchParams }: { searchParams: ContactSearchParams }) {
  const { team, item, product } = await searchParams;
  const [services, publishedProducts] = await Promise.all([getPublishedServices(), getPublishedProducts()]);
  const serviceOptions = services.map(({ slug, title }) => ({ slug, title }));
  const publishedSlugs = new Set(publishedProducts.map((entry) => entry.slug));
  const productOptions = [
    ...publishedProducts.map((entry) => ({ slug: entry.slug, name: entry.name, description: entry.shortDescription })),
    ...compatibilityProducts.filter((entry) => !publishedSlugs.has(entry.slug)),
  ];
  const initialTeam = resolveContactTeam(team);
  const requestedItem = Array.isArray(item) ? item[0] : item;
  const initialItem = serviceOptions.some((service) => service.slug === requestedItem)
    ? requestedItem ?? ""
    : "";
  const requestedProduct = Array.isArray(product) ? product[0] : product;
  const initialProduct = requestedProduct ? await getPublishedProductBySlug(requestedProduct) : null;
  const initialProducts: ProductSlug[] = initialProduct ? [initialProduct.product.slug] : [];

  return (
    <ContactForm
      initialDemoToken={randomUUID()}
      initialItem={initialItem}
      initialProducts={initialProducts}
      initialMessageToken={randomUUID()}
      initialTeam={initialTeam}
      productOptions={productOptions}
      serviceOptions={serviceOptions}
      key={`${initialTeam}:${initialItem}:${initialProducts.join(",")}`}
    />
  );
}

function ContactFormFallback() {
  return (
    <div
      aria-label="Loading contact form"
      className="min-h-[560px] animate-pulse rounded-[24px] border border-[#DCE7F3] bg-white p-5 shadow-[0_14px_44px_rgba(15,39,70,0.07)] motion-reduce:animate-none sm:p-7 lg:p-8"
      role="status"
    >
      <span className="sr-only">Loading contact form</span>
      <div className="mb-7 grid grid-cols-3 gap-2 border-b border-[#E1E8EF] pb-3">
        <span className="h-5 w-28 rounded bg-[#E8F2FF]" />
        <span className="h-5 w-36 rounded bg-[#EEF3F8]" />
        <span className="h-5 w-28 rounded bg-[#EEF3F8]" />
      </div>
      <div className="mb-7 h-7 w-2/3 rounded bg-[#EEF3F8]" />
      <div className="mb-5 h-12 rounded-xl bg-[#F4F7FB]" />
      <div className="mb-5 grid grid-cols-2 gap-4">
        <span className="h-12 rounded-xl bg-[#F4F7FB]" />
        <span className="h-12 rounded-xl bg-[#F4F7FB]" />
      </div>
      <div className="mb-5 h-12 rounded-xl bg-[#F4F7FB]" />
      <div className="mb-5 h-28 rounded-xl bg-[#F4F7FB]" />
      <div className="h-12 rounded-full bg-[#E8F2FF]" />
    </div>
  );
}

export default async function ContactPage({ searchParams }: { searchParams: ContactSearchParams }) {
  const [contact, contactFaqs, page] = await Promise.all([
    readContactSettings(),
    getPublicFaqs({ featuredOnly: true, take: 4 }),
    getPublishedCmsPage("CONTACT"),
  ] as const);
  const phoneHref = `tel:${contact.phone.replace(/[^+\d]/g, "")}`;
  const whatsappNumber = contact.whatsapp.replace(/\D/g, "");
  const mapEmbed = mapEmbedSrc(contact.mapEmbed);
  const socials = [
    { label: "Facebook", href: contact.facebook },
    { label: "Instagram", href: contact.instagram },
    { label: "TikTok", href: contact.tiktok },
    { label: "YouTube", href: contact.youtube },
    ...contactDetails.socials.filter((social) => social.label === "X"),
  ].filter((social) => social.href);

  return (
    <>
      <main className="min-w-0 flex-1">
        <section
          aria-labelledby="contact-heading"
          className="relative isolate overflow-hidden border-b border-[#E1E8EF] bg-[radial-gradient(ellipse_at_82%_8%,rgba(214,234,252,0.62),transparent_38%),linear-gradient(180deg,#F8FBFF_0%,#FFFFFF_100%)]"
        >
          <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-[#1685E8]/10 sm:right-[8%]" />
          <div className="relative mx-auto max-w-[1240px] px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:px-10 lg:pb-20 lg:pt-20">
            <p className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22B8CF]" />
              Contact us
            </p>
            <h1
              className="m-0 max-w-[780px] text-[clamp(2.5rem,7.8vw,5rem)] font-bold leading-[0.98] tracking-[-0.06em] text-[#111827]"
              id="contact-heading"
            >
              {page?.title || "Let's talk about your business"}
            </h1>
            {page?.contentHtml ? (
              <div className="mb-0 mt-5 max-w-[660px] text-base leading-7 text-[#52647D] sm:text-lg sm:leading-8" dangerouslySetInnerHTML={{ __html: page.contentHtml }} />
            ) : (
              <p className="mb-0 mt-5 max-w-[660px] text-base leading-7 text-[#52647D] sm:text-lg sm:leading-8">Tell us what you&apos;re working on and which service you&apos;re exploring. Share the details you already have, and we can start from there.</p>
            )}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-6 text-base font-semibold text-white no-underline transition-[background-color,transform] hover:-translate-y-px hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                href="#contact-form"
              >
                <MessageIcon />
                Send a message
                <ArrowIcon />
              </a>
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#C7DDF8] bg-white px-6 text-base font-semibold text-[#087BEE] no-underline transition-colors hover:bg-[#F3F8FE] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                href="#booking"
              >
                <CalendarIcon />
                Book a consultation
              </a>
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#C7DDF8] bg-white px-6 text-base font-semibold text-[#087BEE] no-underline transition-colors hover:bg-[#F3F8FE] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                href="#demo"
              >
                <CalendarIcon />
                Request a demo
              </a>
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#C7DDF8] bg-white px-6 text-base font-semibold text-[#087BEE] no-underline transition-colors hover:bg-[#F3F8FE] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                href="#contact-info"
              >
                Contact info
              </a>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#C7DDF8] bg-white px-6 text-base font-semibold text-[#087BEE] no-underline transition-colors hover:bg-[#F3F8FE] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                href="/testimonials/submit?origin=contact"
              >
                Share a testimonial
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Contact GlobalTech" className="bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFF_100%)] py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10 lg:px-10">
            <aside aria-labelledby="contact-details-heading" className="min-w-0" id="contact-info">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#1685E8]">
                Get in touch
              </p>
              <h2
                className="mb-6 text-2xl font-semibold tracking-[-0.04em] text-[#111827] sm:text-3xl"
                id="contact-details-heading"
              >
                Contact details
              </h2>

              <div className="grid gap-3">
                <a
                  className="group flex min-h-20 items-center gap-4 rounded-2xl border border-[#DCE7F3] bg-white p-4 text-inherit no-underline transition-[border-color,box-shadow,transform] hover:-translate-y-px hover:border-[#B9D6F4] hover:shadow-[0_10px_26px_rgba(15,39,70,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                  href={`mailto:${contact.email}`}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#087BEE]">
                    <ContactIcon kind="email" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#111827]">Email</span>
                    <span className="mt-0.5 block break-all text-sm leading-5 text-[#52647D]">{contact.email}</span>
                  </span>
                </a>

                <a
                  className="group flex min-h-20 items-center gap-4 rounded-2xl border border-[#DCE7F3] bg-white p-4 text-inherit no-underline transition-[border-color,box-shadow,transform] hover:-translate-y-px hover:border-[#B9D6F4] hover:shadow-[0_10px_26px_rgba(15,39,70,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                  href={phoneHref}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#087BEE]">
                    <ContactIcon kind="phone" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#111827]">Phone</span>
                    <span className="mt-0.5 block text-sm leading-5 text-[#52647D]">{contact.phone}</span>
                  </span>
                </a>

                <a
                  aria-label="Chat with GlobalTech on WhatsApp"
                  className="group flex min-h-20 items-center gap-4 rounded-2xl border border-[#DCE7F3] bg-white p-4 text-inherit no-underline transition-[border-color,box-shadow,transform] hover:-translate-y-px hover:border-[#B9D6F4] hover:shadow-[0_10px_26px_rgba(15,39,70,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                  href={whatsappNumber ? `https://wa.me/${whatsappNumber}` : "#contact-info"}
                  rel="noreferrer"
                  target="_blank"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#087BEE]">
                    <WhatsAppIcon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#111827]">WhatsApp chat</span>
                    <span className="mt-0.5 block text-sm leading-5 text-[#52647D]">Message us on WhatsApp</span>
                  </span>
                  <ArrowIcon />
                </a>

                <a
                  className="group flex min-h-20 items-center gap-4 rounded-2xl border border-[#DCE7F3] bg-white p-4 text-inherit no-underline transition-[border-color,box-shadow] hover:border-[#B9D6F4] hover:shadow-[0_10px_26px_rgba(15,39,70,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
                  href={contact.mapUrl || "#contact-info"}
                  rel="noreferrer"
                  target="_blank"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#087BEE]">
                    <ContactIcon kind="location" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#111827]">Address</span>
                    <span className="mt-0.5 block text-sm leading-5 text-[#52647D]">{contact.address}</span>
                  </span>
                  <ArrowIcon />
                </a>

                <div className="flex min-h-20 items-center gap-4 rounded-2xl border border-[#DCE7F3] bg-white p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#087BEE]">
                    <ContactIcon kind="hours" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#111827]">Office hours</span>
                    <span className="mt-0.5 block text-sm leading-5 text-[#52647D]">{contact.hours}</span>
                  </span>
                </div>
              </div>

              {mapEmbed ? (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE7F3] bg-white">
                  <iframe className="h-64 w-full" src={mapEmbed} title="GlobalTech location map" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
                </div>
              ) : null}

              <div className="mt-6 rounded-2xl border border-[#DCE7F3] bg-white p-5 shadow-[0_8px_24px_rgba(15,39,70,0.04)]">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="m-0 text-sm font-semibold text-[#111827]">Follow GlobalTech</h3>
                  <span className="text-sm text-[#64748B]">Social channels</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {socials.map((social) => (
                    <a
                      aria-label={`Open GlobalTech on ${social.label}`}
                      className="inline-flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border border-[#DCE7F3] bg-[#F8FBFF] px-2 py-2 text-sm font-semibold text-[#334155] no-underline transition-[border-color,background-color,transform] hover:-translate-y-px hover:border-[#B9D6F4] hover:bg-[#EEF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                      href={social.href}
                      key={social.label}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <span className="text-[#087BEE]"><SocialIcon label={social.label} /></span>
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            </aside>

            {contact.formEnabled ? (
              <Suspense fallback={<ContactFormFallback />}>
                <ContactFormForTeam searchParams={searchParams} />
              </Suspense>
            ) : (
              <div className="rounded-[24px] border border-[#DCE7F3] bg-white p-6 text-sm leading-6 text-[#52647D] shadow-[0_14px_44px_rgba(15,39,70,0.07)]">Our contact form is temporarily unavailable. Please use the contact details to reach our team.</div>
            )}
          </div>
        </section>

        <section
          aria-labelledby="contact-faq-heading"
          className="border-t border-[#E1E8EF] bg-[#F8FBFF] py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-[1240px] gap-7 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-12 lg:px-10">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#1685E8]">
                Frequently asked
              </p>
              <h2
                className="m-0 text-[clamp(1.8rem,4vw,2.5rem)] font-semibold leading-tight tracking-[-0.045em] text-[#111827]"
                id="contact-faq-heading"
              >
                A few things you may want to know
              </h2>
            </div>
            <ContactFaq items={contactFaqs} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
