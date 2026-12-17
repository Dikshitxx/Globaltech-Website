import Navbar from "@/components/navbar";
import Footer from "@/components/footer";

// Array containing company services.
const services = [
  {
    title: "IT Support",
    description: "Helpful support to keep your computers and systems running.",
  },
  {
    title: "Cloud Solutions",
    description: "Simple cloud tools to help your team work from anywhere.",
  },
  {
    title: "IT Consulting",
    description: "Clear advice to help you choose the right technology.",
  },
];

// Main homepage component.
export default function Home() {
  return (
    <>
      {/* Website Navbar */}
      <Navbar />

      <main>
        {/* ================= HOME SECTION ================= */}
        <section
          className="bg-blue-50 px-6 py-24 text-center"
          id="home"
        >
          <p className="mb-3 font-semibold text-blue-700">
            Your partner in technology
          </p>

          {/* Main homepage heading */}
          <h1 className="mx-auto mb-5 max-w-3xl text-4xl font-bold text-slate-900 sm:text-5xl">
            Simple IT solutions for your business
          </h1>

          {/* Homepage description */}
          <p className="mx-auto mb-8 max-w-2xl text-lg leading-8 text-slate-600">
            We help businesses work smarter with reliable technology and
            friendly support.
          </p>

          {/* Contact button */}
          <a
            className="inline-block rounded bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
            href="#contact"
          >
            Get in touch
          </a>
        </section>

        {/* ================= SERVICES SECTION ================= */}
        <section
          className="mx-auto max-w-6xl px-6 py-16 text-center"
          id="services"
        >
          <h2 className="mb-3 text-3xl font-bold text-slate-900">
            Our Services
          </h2>

          <p className="mb-10 text-slate-600">
            We make technology easier, so you can focus on your business.
          </p>

          {/* Grid layout for service cards */}
          <div className="grid gap-6 text-left md:grid-cols-3">

            {/* Generate cards dynamically using map() */}
            {services.map((service) => (
              <article
                className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
                key={service.title}
              >
                {/* Service title */}
                <h3 className="mb-3 text-xl font-semibold text-blue-700">
                  {service.title}
                </h3>

                {/* Service description */}
                <p className="leading-7 text-slate-600">
                  {service.description}
                </p>
              </article>
            ))}

          </div>
        </section>

        {/* ================= CONTACT SECTION ================= */}
        <section
          className="bg-blue-800 px-6 py-14 text-center text-white"
          id="contact"
        >
          <h2 className="mb-3 text-3xl font-bold">
            Ready to get started?
          </h2>

          <p className="mb-6">
            Let's talk about how we can help your business.
          </p>

          {/* Opens the default email application */}
          <a
            className="inline-block rounded bg-white px-6 py-3 font-semibold text-blue-800 hover:bg-blue-50"
            href="mailto:hello@globaltech.com"
          >
            Contact us
          </a>
        </section>
      </main>

      {/* Website Footer */}
      <Footer />
    </>
  );
}
