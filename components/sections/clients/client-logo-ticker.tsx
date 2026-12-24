import Image from "next/image";
import { getActiveClients } from "@/lib/clients";

export default async function ClientLogoTicker() {
  const homepageTickerClients = await getActiveClients({ featuredOnly: true });
  if (!homepageTickerClients.length) return null;
  return (
    <section
      aria-labelledby="client-ticker-heading"
      className="overflow-hidden border-y border-[#E5EEF8] bg-gradient-to-br from-[#F8FBFF] via-[#EEF5FF] to-[#F7FAFE] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <div className="mb-8 text-center">
          <h2
            className="mb-2 text-2xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-3xl"
            id="client-ticker-heading"
          >
            Trusted by Leading Organisations
          </h2>
          <p className="m-0 text-sm text-[#526A8E] sm:text-base">
            Building lasting partnerships across industries.
          </p>
        </div>
      </div>

      <div
        aria-label="Client logos"
        className="client-logo-ticker__viewport"
        role="region"
        tabIndex={0}
      >
        <div className="client-logo-ticker__track">
          {[0, 1].map((copy) => (
            <div
              aria-hidden={copy === 1}
              className={`client-logo-ticker__group${copy === 1 ? " client-logo-ticker__group--duplicate" : ""}`}
              key={copy}
            >
              {homepageTickerClients.map((client) => (
                <div
                  className="flex h-20 w-36 shrink-0 items-center justify-center sm:w-40"
                  key={client.id}
                >
                  <Image
                    alt={copy === 1 ? "" : client.logoAlt}
                    className="h-14 w-full object-contain"
                    height={100}
                    sizes="160px"
                    src={client.logo}
                    width={200}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
