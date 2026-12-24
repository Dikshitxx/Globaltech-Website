export type Service = {
  slug: string;
  title: string;
  category: string;
  description: string;
  homeDescription: string;
  chips: string[];
  image: string;
  imageAlt: string;
  homeImageAlt: string;
  homeIcon: "managed-it" | "software-development" | "cybersecurity" | "cloud" | "data-analytics" | "custom-software";
  homeCardWide: boolean;
  navIcon: "company" | "team" | "service" | "cloud" | "product" | "resource";
};

export const services: Service[] = [
  {
    slug: "managed-it-services",
    title: "Managed IT services",
    category: "IT operations",
    description: "Reliable day-to-day support to keep your business running smoothly.",
    homeDescription: "Reliable day-to-day support to keep your business running smoothly.",
    chips: ["24/7 monitoring", "Help desk", "Patching"],
    image: "/images/services/managed-it.webp",
    imageAlt: "Isometric server room with connected blue-lit infrastructure",
    homeImageAlt: "Isometric server room with connected blue-lit infrastructure",
    homeIcon: "managed-it",
    homeCardWide: false,
    navIcon: "product",
  },
  {
    slug: "software-development",
    title: "Software development",
    category: "Digital products",
    description: "Web and mobile products built, shipped and maintained by one team.",
    homeDescription: "Thoughtful digital products built around the way your team works.",
    chips: ["Web apps", "Mobile", "APIs"],
    image: "/images/services/software-development.webp",
    imageAlt: "Glass technology cube holding a connected digital network",
    homeImageAlt: "Glass-like technology cube with a connected digital network",
    homeIcon: "software-development",
    homeCardWide: true,
    navIcon: "service",
  },
  {
    slug: "cybersecurity-solutions",
    title: "Cybersecurity solutions",
    category: "Digital protection",
    description: "Find weak spots and stop threats before they reach your team.",
    homeDescription: "Practical protection for your data, devices, and people.",
    chips: ["Zero trust", "Audits", "Incident response"],
    image: "/images/services/cybersecurity.webp",
    imageAlt: "Blue security shield surrounded by connected network elements",
    homeImageAlt: "Blue security shield surrounded by connected network elements",
    homeIcon: "cybersecurity",
    homeCardWide: false,
    navIcon: "service",
  },
  {
    slug: "cloud-integration",
    title: "Cloud integration",
    category: "Cloud services",
    description: "Move to the cloud without downtime and keep costs under control.",
    homeDescription: "Connect your tools and teams with secure, flexible cloud services.",
    chips: ["Migration", "Cost control", "Backups"],
    image: "/images/services/cloud-integration.webp",
    imageAlt: "Cloud computing infrastructure with illuminated server racks",
    homeImageAlt: "Cloud computing infrastructure with illuminated server racks",
    homeIcon: "cloud",
    homeCardWide: false,
    navIcon: "cloud",
  },
  {
    slug: "data-analytics",
    title: "Data analytics",
    category: "Business intelligence",
    description: "Dashboards and reports that turn your numbers into decisions.",
    homeDescription: "Turn business information into clearer, more confident decisions.",
    chips: ["Dashboards", "Forecasting", "Pipelines"],
    image: "/images/services/data-analytics.webp",
    imageAlt: "Glowing blue glass bars visualizing data and business growth",
    homeImageAlt: "Glowing blue glass bars visualizing data and business growth",
    homeIcon: "data-analytics",
    homeCardWide: false,
    navIcon: "service",
  },
  {
    slug: "custom-software",
    title: "Custom software",
    category: "Enterprise systems",
    description: "Systems built around how your company works, connected to your tools.",
    homeDescription: "Purpose-built applications designed around your business needs.",
    chips: ["ERP", "Integrations", "Automation"],
    image: "/images/services/custom-software.webp",
    imageAlt: "Connected global technology infrastructure centered around a digital globe",
    homeImageAlt: "Connected global technology infrastructure centered around a digital globe",
    homeIcon: "custom-software",
    homeCardWide: true,
    navIcon: "service",
  },
];
