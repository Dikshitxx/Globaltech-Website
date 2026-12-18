export type Service = {
  slug: string;
  title: string;
  category: string;
  description: string;
  chips: string[];
  image: string;
  imageAlt: string;
  href: string;
};

export const services: Service[] = [
  {
    slug: "managed-it-services",
    title: "Managed IT services",
    category: "IT operations",
    description: "Reliable day-to-day support to keep your business running smoothly.",
    chips: ["24/7 monitoring", "Help desk", "Patching"],
    image: "/images/services/managed-it.webp",
    imageAlt: "Isometric server room with connected blue-lit infrastructure",
    href: "/services/managed-it-services",
  },
  {
    slug: "software-development",
    title: "Software development",
    category: "Digital products",
    description: "Web and mobile products built, shipped and maintained by one team.",
    chips: ["Web apps", "Mobile", "APIs"],
    image: "/images/services/software-development.webp",
    imageAlt: "Glass technology cube holding a connected digital network",
    href: "/services/software-development",
  },
  {
    slug: "cybersecurity-solutions",
    title: "Cybersecurity solutions",
    category: "Digital protection",
    description: "Find weak spots and stop threats before they reach your team.",
    chips: ["Zero trust", "Audits", "Incident response"],
    image: "/images/services/cybersecurity.webp",
    imageAlt: "Blue security shield surrounded by connected network elements",
    href: "/services/cybersecurity-solutions",
  },
  {
    slug: "cloud-integration",
    title: "Cloud integration",
    category: "Cloud services",
    description: "Move to the cloud without downtime and keep costs under control.",
    chips: ["Migration", "Cost control", "Backups"],
    image: "/images/services/cloud-integration.webp",
    imageAlt: "Cloud computing infrastructure with illuminated server racks",
    href: "/services/cloud-integration",
  },
  {
    slug: "data-analytics",
    title: "Data analytics",
    category: "Business intelligence",
    description: "Dashboards and reports that turn your numbers into decisions.",
    chips: ["Dashboards", "Forecasting", "Pipelines"],
    image: "/images/services/data-analytics.webp",
    imageAlt: "Glowing blue glass bars visualizing data and business growth",
    href: "/services/data-analytics",
  },
  {
    slug: "custom-software",
    title: "Custom software",
    category: "Enterprise systems",
    description: "Systems built around how your company works, connected to your tools.",
    chips: ["ERP", "Integrations", "Automation"],
    image: "/images/services/custom-software.webp",
    imageAlt: "Connected global technology infrastructure centered around a digital globe",
    href: "/services/custom-software",
  },
];
