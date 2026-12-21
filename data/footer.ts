import { services } from "@/data/services";

export const ctaActions = {
  contact: {
    label: "Contact Us",
    href: "mailto:hello@globaltech.com",
  },
  services: {
    label: "Explore Our Services",
    href: "/services",
  },
};

export const footerCompanyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Our Team", href: "/team" },
  { label: "Clients", href: "/clients" },
  { label: "Testimonials", href: "/testimonials" },
];

export const footerServiceLinks = services.map((service) => ({
  label: service.title,
  href: service.href,
}));

export const footerResourceLinks = [
  { label: "Blogs", href: "/blogs" },
  { label: "FAQ", href: "/faq" },
];

export const footerContact = {
  email: "hello@globaltech.com",
  location: {
    label: "Teku, Kathmandu",
    href: "https://www.google.com/maps/dir/?api=1&destination=27.6975665%2C85.304631",
  },
  ctaHref: "/#contact",
};
