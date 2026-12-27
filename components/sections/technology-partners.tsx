import Image from "next/image";
import type { PublicTechnologyPartner } from "@/lib/technology-partners";

type TechnologyPartnersProps = {
  partners: PublicTechnologyPartner[];
  title: string;
};

export default function TechnologyPartners({ partners, title }: TechnologyPartnersProps) {
  if (partners.length === 0) return null;

  return (
    <section aria-labelledby="technology-partners-heading" className="bg-[#F8FBFF]">
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">
          Technology partners
        </p>
        <h2
          className="m-0 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.05em] text-[#111827]"
          id="technology-partners-heading"
        >
          {title}
        </h2>
        <ul className="mt-7 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4 sm:gap-4">
          {partners.map((partner) => (
            <li
              className="flex min-h-16 items-center justify-center rounded-xl border border-[#DCE7F3] bg-white px-4 py-3"
              key={partner.slug}
            >
              <div className="relative h-10 w-full sm:h-12">
                <Image
                  alt={partner.logoAlt}
                  className="object-contain"
                  fill
                  sizes="(min-width: 640px) 22vw, 42vw"
                  src={partner.logo}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
