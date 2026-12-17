import next from "next";
export default function Navbar() {
  return (
    <header className="bg-white shadow-sm">
      <nav className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

       
        <a
          className="text-2xl font-bold text-blue-700"
          href="#home"
        >
          GlobalTech
        </a>

        <div className="flex flex-wrap gap-6 text-sm text-slate-700">
          <a
            className="transition-colors hover:text-blue-700"
            href="#home"
          >
            Home
          </a>

          <a
            className="transition-colors hover:text-blue-700"
            href="#services"
          >
            Services
          </a>

        <a
        className="transition-colors hover:text-blue-700"
        href="/about"
        >
  About
</a>

          <a
            className="transition-colors hover:text-blue-700"
            href="#products"
          >
            Products
          </a>

          <a
            className="transition-colors hover:text-blue-700"
            href="#contact"
          >
            Contact
          </a>
        </div>

      </nav>
    </header>
  );
}
