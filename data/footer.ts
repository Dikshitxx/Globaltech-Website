import { services } from "@/data/services";

export const ctaActions = {
  contact: {
    label: "Contact Us",
    href: "/contact",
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
  companyName: "Globaltech Solution Pvt. Ltd.",
  email: "info@globaltech.com.np",
  phones: [
    { label: "01-5329949", href: "tel:+97715329949" },
    { label: "01-5329952", href: "tel:+97715329952" },
    { label: "01-5329982", href: "tel:+97715329982" },
    { label: "9851069643", href: "tel:+9779851069643" },
    { label: "9802069643", href: "tel:+9779802069643" },
  ],
  hours: "Sunday - Friday, 10:00 AM - 6:00 PM",
  location: {
    label: "Teku, Kathmandu, Nepal",
    href: "https://www.google.com/maps/dir/?api=1&destination=27.6975665%2C85.304631",
  },
  ctaHref: "/contact",
};
