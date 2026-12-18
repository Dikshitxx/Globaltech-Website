import Image from "next/image";
import Footer from "@/components/footer";
import { clientsPageClients } from "@/data/clients";

export default function ClientsPage() {
  return (
    <>
      <main className="min-w-0 flex-1 bg-[#F8FBFF]">
        <section
          aria-labelledby="clients-heading"
          className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
        >
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#087BEE]">
              Our clients
            </p>
            <h1
              className="mb-4 text-4xl font-bold tracking-[-0.04em] text-[#0F172A] sm:text-5xl"
              id="clients-heading"
            >
              Trusted by organisations across Nepal
            </h1>
            <p className="m-0 text-base leading-7 text-[#526A8E] sm:text-lg">
              Building lasting partnerships across industries.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {clientsPageClients.map((client) => (
              <article
                className="group flex min-h-40 flex-col items-center justify-center gap-4 rounded-2xl bg-white px-4 py-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] ring-1 ring-[#E5EEF8] transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(15,23,42,0.09)]"
                key={client.id}
              >
                <div className="flex h-20 w-full items-center justify-center">
                  <Image
                    alt={`${client.name} logo`}
                    className="h-16 w-full object-contain transition-transform duration-200 group-hover:scale-105"
                    height={100}
                    sizes="(min-width: 1024px) 220px, (min-width: 640px) 180px, 42vw"
                    src={client.logo}
                    width={220}
                  />
                </div>
                <h2 className="m-0 text-center text-sm font-semibold leading-5 text-[#344762]">
                  {client.name}
                </h2>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
