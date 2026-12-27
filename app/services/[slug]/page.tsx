import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Monitor, Sparkles } from "lucide-react";
import Footer from "@/components/layout/footer";
import { ClientTestimonialsPreview } from "@/components/sections/testimonials/testimonials-experience";
import { getTestimonialsByOriginTag } from "@/lib/clients";
import { getPublishedServiceBySlug } from "@/lib/services";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) return { title: "Service not found | GlobalTech", robots: { index: false, follow: false } };
  return {
    title: service.seoTitle || `${service.title} | GlobalTech`,
    description: service.seoDescription || service.description,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#087BEE] sm:text-xs">
      {children}<span aria-hidden="true" className="h-px w-6 bg-[#087BEE]" />
    </p>
  );
}

function CheckList({ items, compact = false }: { items: string[]; compact?: boolean }) {
  if (!items.length) return null;
  return (
    <ul className={`m-0 grid list-none p-0 ${compact ? "gap-3" : "gap-4"}`}>
      {items.map((item, index) => (
        <li className="flex items-start gap-3 text-sm leading-6 text-[#334B68] sm:text-[15px]" key={`${index}-${item}`}>
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#087BEE] text-white shadow-[0_3px_8px_rgba(8,123,238,0.18)]">
            <Check size={12} strokeWidth={3} aria-hidden="true" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) notFound();
  const testimonials = await getTestimonialsByOriginTag(slug);

  const gallery = service.images.filter((image) => image.url !== service.image);
  const featureItems = service.features.length ? service.features : service.chips;
  const overview = service.fullDescription || service.description;
  const contactHref = `/contact?team=sales&item=${encodeURIComponent(service.slug)}`;
  const secondaryImage = gallery[0];
  const audienceLayout = service.useCases.length && service.idealFor.length ? "lg:grid-cols-[1fr_0.88fr_1fr]" : "lg:grid-cols-2";
  const galleryItems = service.useCases.length || service.idealFor.length ? gallery.slice(1) : gallery;

  return (
    <>
      <main className="min-w-0 flex-1 text-[#111827]">
        <section className="relative isolate overflow-hidden bg-[linear-gradient(120deg,#F4F8FF_0%,#EAF3FF_58%,#DDEBFC_100%)]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-48 -z-10 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(8,123,238,0.13),rgba(8,123,238,0)_68%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-48 top-12 -z-10 h-[34rem] w-[34rem] rounded-full border border-white/50" />
          <div className="mx-auto max-w-[1240px] px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-14 lg:px-10 lg:pb-20 lg:pt-16">
            <div className="grid items-center gap-9 lg:grid-cols-[0.94fr_1.06fr] lg:gap-12">
              <div className="max-w-[580px]">
                <span className="mb-5 inline-flex min-h-9 items-center gap-2 rounded-full border border-[#C9DDF5] bg-[#DCEBFF]/75 px-3.5 text-xs font-bold uppercase tracking-[0.08em] text-[#087BEE]">
                  <Monitor size={15} strokeWidth={2.2} aria-hidden="true" />
                  {service.category}
                </span>
                <h1 className="mb-5 mt-0 text-[clamp(2.6rem,5.7vw,4.65rem)] font-bold leading-[0.99] tracking-[-0.065em] text-[#101B35]">
                  {service.heroHeading || service.title}
                </h1>
                {service.tagline && <p className="mb-2 mt-0 text-lg font-semibold leading-7 text-[#304765] sm:text-xl">{service.tagline}</p>}
                <p className="m-0 max-w-[520px] text-base leading-7 text-[#465D7C] sm:text-lg sm:leading-8">{service.heroDescription || service.description}</p>

                {service.chips.length > 0 && (
                  <ul aria-label={`${service.title} service highlights`} className="mt-5 flex flex-wrap gap-2 p-0">
                    {service.chips.slice(0, 4).map((chip) => (
                      <li className="list-none rounded-full border border-white/90 bg-white/75 px-3 py-1.5 text-xs font-semibold text-[#31577F] shadow-[0_2px_8px_rgba(15,50,90,0.04)]" key={chip}>{chip}</li>
                    ))}
                  </ul>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-bold text-white no-underline shadow-[0_8px_20px_rgba(8,123,238,0.22)] transition-[background-color,box-shadow,transform] hover:-translate-y-0.5 hover:bg-[#0564C7] hover:shadow-[0_12px_25px_rgba(8,123,238,0.26)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none sm:min-h-12 sm:px-6" href={contactHref}>
                    Get a consultation <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                  </Link>
                  <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#087BEE] bg-white/55 px-5 text-sm font-semibold text-[#087BEE] no-underline transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] sm:min-h-12" href="#overview">
                    Explore service <ChevronRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[650px] lg:mr-0">
                <div aria-hidden="true" className="absolute -left-4 top-[8%] h-[84%] w-[18%] rounded-[50%] bg-[#CAE1FB] sm:-left-7" />
                <div className="relative aspect-[1.36] overflow-hidden rounded-[28px] border-[5px] border-white/70 bg-[#CFE2F7] shadow-[0_22px_50px_rgba(21,61,104,0.18)] sm:rounded-[34px] sm:border-[7px]" style={{ borderRadius: "30% 8% 8% 8% / 22% 8% 12% 12%" }}>
                  <Image alt={service.imageAlt} className="object-cover" fill priority sizes="(min-width: 1024px) 54vw, 100vw" src={service.image} />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#07162D]/45 via-transparent to-transparent" />
                </div>
                <div className="absolute -bottom-4 right-0 flex max-w-[min(270px,78%)] items-center gap-3 rounded-2xl border border-[#E2ECF8] bg-white/95 px-3.5 py-3 shadow-[0_12px_32px_rgba(21,61,104,0.16)] backdrop-blur sm:-bottom-5 sm:right-1 sm:px-4 sm:py-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EAF3FF] text-[#087BEE]">
                    <Sparkles size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-[#152541]">{service.chips[0] || service.category}</span>
                    <span className="mt-0.5 block text-xs text-[#64748B]">A GlobalTech service</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20" id="overview">
          <div className="mx-auto grid max-w-[1240px] gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-center lg:gap-12">
            <div className="max-w-[440px]">
              <SectionLabel>Overview</SectionLabel>
              <h2 className="mb-4 mt-0 text-[clamp(1.9rem,3.5vw,2.8rem)] font-bold leading-[1.06] tracking-[-0.055em] text-[#101B35]">A complete {service.title.toLowerCase()} solution for your business.</h2>
              <p className="m-0 whitespace-pre-line text-sm leading-7 text-[#52647D] sm:text-base">{overview}</p>
            </div>

            {featureItems.length > 0 && (
              <div className="rounded-[24px] border border-[#DCE8F8] bg-[linear-gradient(135deg,#F5F9FF_0%,#EDF5FF_100%)] p-5 sm:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#DCEBFF] text-[#087BEE]"><Sparkles size={17} aria-hidden="true" /></span>
                  <h3 className="m-0 text-base font-bold tracking-[-0.02em] text-[#142442]">Key features</h3>
                </div>
                <ul className="m-0 grid list-none gap-0 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {featureItems.slice(0, 6).map((feature, index) => (
                    <li className={`flex min-h-[92px] items-start gap-3 border-[#D8E5F5] py-3 sm:px-3 ${index > 0 ? "sm:border-l" : ""} ${index > 2 ? "sm:border-t" : ""}`} key={`${index}-${feature}`}>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#C5DDF9] bg-white text-[#087BEE] shadow-sm"><Check size={15} strokeWidth={2.6} aria-hidden="true" /></span>
                      <span className="pt-1 text-sm font-semibold leading-5 text-[#192944]">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {service.benefits.length > 0 && (
          <section className="bg-[linear-gradient(110deg,#EAF3FF_0%,#F2F7FF_100%)] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-18">
            <div className="mx-auto grid max-w-[1240px] gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:gap-10">
              <div className="max-w-[400px]">
                <SectionLabel>Benefits</SectionLabel>
                <h2 className="mb-3 mt-0 text-[clamp(1.9rem,3.5vw,2.7rem)] font-bold leading-[1.05] tracking-[-0.055em] text-[#101B35]">Why choose {service.title}?</h2>
                <p className="mb-5 mt-0 text-sm leading-6 text-[#52647D] sm:text-base">{service.tagline || service.description}</p>
                <Link className="group inline-flex min-h-10 items-center gap-2 rounded-full bg-[#087BEE] px-4 text-sm font-bold text-white no-underline transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href={contactHref}>
                  Learn more <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </div>
              <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-4">
                {service.benefits.slice(0, 4).map((benefit, index) => (
                  <li className="flex min-h-[158px] flex-col items-center justify-center rounded-[19px] border border-[#DCE8F8] bg-white/90 px-4 py-5 text-center shadow-[0_8px_22px_rgba(21,61,104,0.05)]" key={`${index}-${benefit}`}>
                    <span className={`mb-3 grid h-11 w-11 place-items-center rounded-full ${index % 2 ? "bg-[#DDF3F0] text-[#159C92]" : "bg-[#E6F2FF] text-[#087BEE]"}`}>
                      {index % 2 ? <Check size={20} strokeWidth={2.7} aria-hidden="true" /> : <Sparkles size={20} aria-hidden="true" />}
                    </span>
                    <span className="text-sm font-bold leading-5 text-[#142442]">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {(service.useCases.length > 0 || service.idealFor.length > 0) && (
          <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
            <div className={`mx-auto grid max-w-[1240px] gap-8 ${audienceLayout} lg:items-center lg:gap-8`}>
              {service.useCases.length > 0 && (
                <div className="py-2">
                  <SectionLabel>Use cases</SectionLabel>
                  <h2 className="mb-5 mt-0 text-[clamp(1.8rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.05em] text-[#101B35]">Where {service.title.toLowerCase()} can help</h2>
                  <CheckList items={service.useCases} compact />
                </div>
              )}

              <div className="relative aspect-[1.12] min-h-[230px] overflow-hidden rounded-[22px] border border-[#DCE8F8] bg-[#EAF3FF] shadow-[0_14px_34px_rgba(21,61,104,0.11)]">
                <Image alt={secondaryImage?.alt || service.imageAlt} className="object-cover" fill sizes="(min-width: 1024px) 28vw, 90vw" src={secondaryImage?.url || service.image} />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#07162D]/30 to-transparent" />
              </div>

              {service.idealFor.length > 0 && (
                <div className="border-l-0 py-2 lg:border-l lg:border-[#E1E8EF] lg:pl-8">
                  <SectionLabel>Ideal for</SectionLabel>
                  <h2 className="mb-5 mt-0 text-[clamp(1.8rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.05em] text-[#101B35]">Made for your business</h2>
                  <CheckList items={service.idealFor} compact />
                </div>
              )}
            </div>
          </section>
        )}

        {galleryItems.length > 0 && (
          <section className="bg-[#F4F8FE] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
            <div className="mx-auto max-w-[1240px]">
              <SectionLabel>More from this service</SectionLabel>
              <h2 className="mb-6 mt-0 text-3xl font-bold tracking-[-0.05em] text-[#101B35]">Service gallery</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {galleryItems.map((image) => (
                  <div className="relative aspect-[1.45] overflow-hidden rounded-[20px] border border-[#DCE8F8] bg-white" key={image.id}>
                    <Image alt={image.alt || service.title} className="object-cover" fill sizes="(min-width: 1024px) 30vw, 50vw" src={image.url} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {service.related.length > 0 && (
          <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
            <div className="mx-auto max-w-[1240px]">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <SectionLabel>Explore further</SectionLabel>
                  <h2 className="m-0 text-3xl font-bold tracking-[-0.05em] text-[#101B35]">Related services</h2>
                </div>
                <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[#087BEE] no-underline hover:text-[#0564C7]" href="/services">All services <ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {service.related.map((related) => (
                  <Link className="group overflow-hidden rounded-[20px] border border-[#DCE8F8] bg-white text-inherit no-underline shadow-[0_8px_22px_rgba(21,61,104,0.04)] transition-[transform,border-color,box-shadow] hover:-translate-y-1 hover:border-[#8FC0F5] hover:shadow-[0_16px_34px_rgba(22,133,232,0.11)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href={`/services/${related.slug}`} key={related.slug}>
                    <div className="relative aspect-[1.85] overflow-hidden bg-[#EAF3FF]">
                      <Image alt={related.imageAlt || related.title} className="object-cover transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transition-none" fill sizes="(min-width: 1024px) 30vw, 90vw" src={related.image} />
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#07162D]/45 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-3 rounded-full border border-white/50 bg-[#07162D]/50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-sm">{related.category}</span>
                    </div>
                    <div className="p-5 sm:p-5">
                      <h3 className="mb-2 mt-0 text-lg font-bold leading-snug tracking-[-0.03em] text-[#142442]">{related.title}</h3>
                      <p className="mb-3 mt-0 line-clamp-2 text-sm leading-6 text-[#64748B]">{related.description}</p>
                      {related.chips.length > 0 && (
                        <ul className="mb-4 flex flex-wrap gap-1.5 p-0">
                          {related.chips.slice(0, 2).map((chip) => <li className="list-none rounded-full bg-[#F0F6FE] px-2.5 py-1 text-[11px] font-semibold text-[#476482]" key={chip}>{chip}</li>)}
                        </ul>
                      )}
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-[#087BEE]">Explore service <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="px-5 pb-14 pt-4 sm:px-8 sm:pb-18 lg:px-10 lg:pb-20">
          <div className="relative isolate mx-auto max-w-[1240px] overflow-hidden rounded-[24px] bg-[#07162D] px-6 py-8 text-white sm:px-9 sm:py-10 lg:px-12">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-40 -z-10 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(8,123,238,0.44),rgba(8,123,238,0)_68%)]" />
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <SectionLabel>Let’s work together</SectionLabel>
                <h2 className="mb-2 mt-0 text-[clamp(1.8rem,3.5vw,2.7rem)] font-bold leading-tight tracking-[-0.05em] text-white">Ready to talk about {service.title.toLowerCase()}?</h2>
                <p className="m-0 text-sm leading-6 text-[#CAD8EB] sm:text-base">Tell us what your team needs and we’ll help you plan a next step.</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#0D2748] no-underline transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#EAF3FF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" href={contactHref}>
                  Get in touch <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
                <Link className="text-sm font-semibold text-white underline underline-offset-4" href={`/testimonials/submit?originTag=${service.slug}`}>Share a testimonial</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <ClientTestimonialsPreview reviews={testimonials} />
      <Footer />
    </>
  );
}
