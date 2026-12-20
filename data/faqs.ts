export type FaqCategory = "General" | "Services" | "Development" | "Pricing" | "Support";

export type FaqItem = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  featured: boolean;
};

export const faqCategories: FaqCategory[] = [
  "General",
  "Services",
  "Development",
  "Pricing",
  "Support",
];

// Keep answers grounded in information published in the existing site.
// Where the site does not state a policy or detail, the answer says so.
export const faqItems: FaqItem[] = [
  {
    id: "what-globaltech-does",
    category: "General",
    question: "What does GlobalTech do?",
    answer:
      "GlobalTech brings business software, IT support, software development, cybersecurity, cloud services and data analytics together to help organisations improve how they work.",
    featured: true,
  },
  {
    id: "services-offered",
    category: "Services",
    question: "What services does GlobalTech offer?",
    answer:
      "The site lists managed IT services, software development, cybersecurity, cloud integration, data analytics and custom software. It also describes business consulting and professional accounting training on demand.",
    featured: true,
  },
  {
    id: "custom-software",
    category: "Development",
    question: "Can GlobalTech develop software around our business needs?",
    answer:
      "Yes. GlobalTech lists custom software and software development among its services, and describes its custom software as designed around how a company works.",
    featured: true,
  },
  {
    id: "service-pricing",
    category: "Pricing",
    question: "How much do GlobalTech services cost?",
    answer:
      "Prices are not published on the website. Use the Contact Us link to share what you need and discuss the available options with the team.",
    featured: true,
  },
  {
    id: "managed-it-support",
    category: "Support",
    question: "Does GlobalTech provide IT support?",
    answer:
      "Managed IT services are one of GlobalTech's listed offerings. The service description mentions day-to-day support, and its service details list monitoring, help desk and patching.",
    featured: false,
  },
  {
    id: "office-location",
    category: "General",
    question: "Where is GlobalTech based?",
    answer:
      "The website lists the GlobalTech office in Teku, Kathmandu. The About section includes a link to directions.",
    featured: false,
  },
  {
    id: "security-cloud-analytics",
    category: "Services",
    question: "Can GlobalTech help with cloud, cybersecurity or data analytics?",
    answer:
      "Yes. Cloud integration, cybersecurity solutions and data analytics are all listed services. The website describes analytics work as dashboards and reports, and cloud integration as connecting tools and teams.",
    featured: false,
  },
  {
    id: "software-project-types",
    category: "Development",
    question: "What kinds of software projects are listed?",
    answer:
      "The website lists web and mobile products, APIs, custom software, Organization Management Software (OMS) and customised ERP among its software work.",
    featured: false,
  },
  {
    id: "technology-stack",
    category: "Development",
    question: "Which programming languages and technologies does GlobalTech use?",
    answer:
      "The website does not publish a programming-language or technology-stack list. Share the project requirements through Contact Us to discuss the technical options for your needs.",
    featured: false,
  },
  {
    id: "project-timelines",
    category: "Development",
    question: "How long does a software project take?",
    answer:
      "The website does not publish standard project timelines. Contact GlobalTech with the work you have in mind to discuss a suitable schedule.",
    featured: false,
  },
  {
    id: "quote-details",
    category: "Pricing",
    question: "What should I include when asking about a project?",
    answer:
      "The website does not specify a formal quote process. You can use Contact Us to describe the service or project you have in mind and share any requirements you already know.",
    featured: false,
  },
  {
    id: "software-maintenance",
    category: "Support",
    question: "Is software maintenance available after launch?",
    answer:
      "GlobalTech's software development service is described as building, shipping and maintaining web and mobile products. Contact the team to discuss the scope for a particular project.",
    featured: false,
  },
  {
    id: "getting-started",
    category: "General",
    question: "How do I get started with GlobalTech?",
    answer:
      "Use the Contact Us link to share what you are looking for. The website does not specify a formal intake process, so include any project or service requirements you already know.",
    featured: true,
  },
];
