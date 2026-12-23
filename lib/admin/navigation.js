/** Administration pages that are not directory resources. */
export const adminSections = [
  { href: "/admin/sections", name: "Home sections", intro: "Arrange homepage sections and control their visibility.", need: "sections.view", icon: "sections", group: "Content" },
  { href: "/admin/pages", name: "Pages", intro: "Manage website pages and SEO.", need: "pages.view", icon: "pages", group: "Content" },
  { href: "/admin/blog", name: "Blog", intro: "Write, publish and organize blog posts.", need: "blog.view", icon: "blog", group: "Content" },
  { href: "/admin/faqs", name: "FAQs", intro: "Manage frequently asked questions.", need: "faqs.view", icon: "faqs", group: "Content" },
  { href: "/admin/reviews", name: "Reviews", intro: "Review and moderate submissions.", need: "reviews.view", icon: "reviews", group: "Content" },
  { href: "/admin/messages", name: "Messages", intro: "Review contact form submissions.", need: "messages.view", icon: "messages", group: "Content" },
  { href: "/admin/settings", name: "Site settings", intro: "Manage contact details, email and reCAPTCHA.", need: "settings.view", icon: "settings" },
  { href: "/admin/staff", name: "Admin staff", intro: "Create staff accounts and manage their status.", need: "staff.view", icon: "staff" },
  { href: "/admin/roles", name: "Roles", intro: "Manage staff roles and permissions.", need: "roles.view", icon: "roles" },
  { href: "/admin/assignments", name: "Role assignment", intro: "Assign roles to staff accounts.", need: "assignments.view", icon: "assignments" },
];
