/** Administration pages that are not directory resources. */
export const adminSections = [
  { href: "/admin/services", name: "Services", intro: "Manage the published services shown across the website.", need: "services.view", icon: "services", group: "Website Management" },
  { href: "/admin/clients", name: "Clients", intro: "Manage client logos and where they appear across the website.", need: "clients.view", icon: "clients", group: "Website Management" },
  { href: "/admin/team", name: "Team", intro: "Manage the published team profiles shown on the website.", need: "team.view", icon: "team", group: "Website Management" },
  { href: "/admin/sections", name: "Home sections", sidebarName: "Home Sections", sidebarPurpose: "Manage homepage section visibility and ordering.", intro: "Arrange homepage sections and control their visibility.", need: "sections.view", icon: "sections", group: "Website Management" },
  { href: "/admin/pages", name: "Pages", intro: "Manage website pages and SEO.", need: "pages.view", icon: "pages", group: "Website Management" },
  { href: "/admin/blog", name: "Blog", intro: "Write, publish and organize blog posts.", need: "blog.view", icon: "blog", group: "Website Management" },
  { href: "/admin/faqs", name: "FAQs", intro: "Manage frequently asked questions.", need: "faqs.view", icon: "faqs", group: "Website Management" },
  { href: "/admin/testimonials", name: "Testimonials", sidebarPurpose: "Manage customer stories displayed on the website.", intro: "Manage testimonial content shown on the homepage and Testimonials page.", need: "testimonials.view", icon: "testimonials", group: "Website Management" },
  { href: "/admin/messages", name: "Messages", sidebarPurpose: "Contact enquiries and demo requests.", intro: "Review contact form submissions.", need: "messages.view", icon: "messages", group: "Communication" },
  { href: "/admin/newsletter", name: "Newsletter", sidebarPurpose: "Review newsletter subscribers and export records.", intro: "Manage newsletter subscriber records.", need: "newsletters.view", icon: "newsletter", group: "Communication" },
  { href: "/admin/settings", name: "Site settings", sidebarName: "Site Settings", sidebarPurpose: "Global website configuration.", intro: "Manage contact details, email and reCAPTCHA.", need: "settings.view", icon: "settings", group: "Configuration" },
  { href: "/admin/staff", name: "Admin staff", sidebarName: "Admin Staff", intro: "Create staff accounts and manage their status.", need: "staff.view", icon: "staff", group: "Administration" },
  { href: "/admin/roles", name: "Roles", intro: "Manage staff roles and permissions.", need: "roles.view", icon: "roles", group: "Administration" },
  { href: "/admin/assignments", name: "Role assignment", sidebarName: "Role Assignment", intro: "Assign roles to staff accounts.", need: "assignments.view", icon: "assignments", group: "Administration" },
];

/** Sidebar-only entries for the directory resources retained in the corporate CMS. */
export const resourceNavigation = [
  { key: "products", name: "Products", purpose: "Future software product catalogue.", icon: "products" },
  { key: "categories", name: "Categories", purpose: "Organise software products and services.", icon: "categories" },
  { key: "banners", name: "Homepage Banners", purpose: "Manage homepage hero slides.", icon: "banners" },
];
