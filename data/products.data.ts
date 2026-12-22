export type ProductFeature = {
  title: string;
  description: string;
  details: string[];
};

export type ProductSlug =
  | "oms-accounting"
  | "oms-payroll"
  | "hospital-manager"
  | "oms-pos"
  | "oms-lab"
  | "e-commerce-solution";

export type Product = {
  id: string;
  name: string;
  slug: ProductSlug;
  category: string;
  tagline: string;
  shortDescription: string;
  description: string;
  heroTitle: string;
  heroDescription: string;
  features: ProductFeature[];
  benefits: string[];
  useCases: string[];
  idealFor: string[];
  highlights: string[];
  integrations: string[];
  keywords: string[];
  images: {
    hero: { src: string; alt: string; width: number; height: number };
    card: { src: string; alt: string; width: number; height: number };
  };
  relatedProducts: string[];
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
};

const products: Product[] = [
  {
    id: "oms-accounting",
    name: "OMS Accounting",
    slug: "oms-accounting",
    category: "Business Management",
    tagline: "Real-time account and inventory control",
    shortDescription:
      "Bring accounting, inventory, and financial reporting together across branches and businesses.",
    description:
      "Streamline accounting data for multiple companies, currencies, charts of accounts, reporting standards, and industry requirements. OMS Accounting supports financial close and statements at both entity and corporate levels, including International Financial Reporting Standards and local requirements.\n\nWork from a real-time, detailed source of financial and inventory information. The system is suited to manufacturers, importers, distributors, traders, retailers, restaurants, departmental stores, service providers, and other businesses.",
    heroTitle: "A clearer view of every account and every branch.",
    heroDescription:
      "Bring financial accounting, inventory management, payables, receivables, and VAT accounting into one connected OMS solution.",
    features: [
      {
        title: "Financial and inventory control",
        description:
          "Manage accounting and inventory information from a detailed, real-time source of truth.",
        details: [
          "Multi-company and multi-branch management",
          "Multi-currency and configurable charts of accounts",
          "Accounts payable, receivable, and VAT accounting",
        ],
      },
      {
        title: "Financial close and reporting",
        description:
          "Prepare financial statements for entity and corporate reporting needs.",
        details: [
          "Support for IFRS and local reporting requirements",
          "Profitability and division-wise ledger reports",
          "Custom chart, pivot, and tabular reports",
        ],
      },
      {
        title: "Inventory costing and order management",
        description:
          "Connect product costs and online orders with your accounting workflows.",
        details: [
          "Finished-goods costing using raw materials and overhead expenses",
          "Online order management from mobile or web",
          "Document attachments for accounting entries",
        ],
      },
      {
        title: "Entry oversight",
        description:
          "Keep teams informed as vouchers and transactions move through the system.",
        details: [
          "Voucher authorisation and posting notifications",
          "Dashboard notifications",
          "SMS and email notifications on entry",
        ],
      },
    ],
    benefits: [
      "Review current financial and inventory information in one place.",
      "Support reporting across multiple companies, branches, and currencies.",
      "Prepare statements to suit applicable international or local standards.",
    ],
    useCases: [
      "Financial accounting and close",
      "Inventory and finished-goods costing",
      "Branch, division, and profitability reporting",
      "Accounts payable, receivable, and VAT accounting",
    ],
    idealFor: [
      "Manufacturers and importers",
      "Distributors, traders, and retailers",
      "Restaurants and departmental stores",
      "Service providers and multi-branch businesses",
    ],
    highlights: [
      "Multi-company and multi-currency",
      "Branch-level management",
      "Financial and inventory reporting",
    ],
    integrations: ["OMS Payroll auto journal-voucher posting"],
    keywords: [
      "accounting",
      "finance",
      "inventory",
      "financial close",
      "multi-branch",
      "multi-currency",
      "IFRS",
      "payables",
      "receivables",
      "VAT",
    ],
    images: {
      hero: {
        src: "/products/oms-accounting.png",
        alt: "OMS Accounting product diagram showing connected purchasing, manufacturing, inventory, sales, and finance modules",
        width: 300,
        height: 300,
      },
      card: {
        src: "/products/oms-accounting.png",
        alt: "OMS Accounting module diagram",
        width: 300,
        height: 300,
      },
    },
    relatedProducts: ["oms-payroll", "oms-pos", "e-commerce-solution"],
    featured: true,
    seoTitle: "OMS Accounting | Financial & Inventory Management",
    seoDescription:
      "Manage financial accounting, inventory, reporting, and multi-branch operations with OMS Accounting from GlobalTech.",
  },
  {
    id: "oms-payroll",
    name: "OMS Payroll",
    slug: "oms-payroll",
    category: "Business Management",
    tagline: "Payroll and HR for any salary structure",
    shortDescription:
      "Keep employee records, attendance, salary processing, and tax calculations connected.",
    description:
      "OMS Payroll supports different salary and reporting structures. It maintains employee details including salary, leave, and appraisal or promotion history, and generates income tax plans using employee investment and other relevant details.\n\nThe payroll module is designed to help teams calculate salary payments, withholdings, and deductions accurately and remit them on time.",
    heroTitle: "Make payroll more accurate, from attendance to payment.",
    heroDescription:
      "Keep employee information, attendance, salary calculations, and tax withholding in one connected payroll and HR module.",
    features: [
      {
        title: "Employee information",
        description:
          "Maintain employee records alongside the details used to administer HR and payroll.",
        details: [
          "Salary, leave, and appraisal or promotion details",
          "Branch, post, department, and grade",
          "Employee database",
        ],
      },
      {
        title: "Attendance and shifts",
        description:
          "Record daily attendance and manage employee shift information.",
        details: ["Daily attendance", "Shift management"],
      },
      {
        title: "Salary and tax processing",
        description:
          "Generate salary sheets and calculate employee tax information.",
        details: [
          "Salary sheet generation",
          "Income tax plans using investment and other employee details",
          "TDS calculation as per IRD norms",
        ],
      },
      {
        title: "Connected accounting and events",
        description:
          "Post payroll journal vouchers into OMS Accounting and manage events.",
        details: ["Automatic JV posting into OMS Accounting", "Event management"],
      },
    ],
    benefits: [
      "Keep employee, salary, leave, and appraisal details together.",
      "Support a range of salary and reporting structures.",
      "Connect payroll journal-voucher posting with OMS Accounting.",
    ],
    useCases: [
      "Employee record management",
      "Attendance and shift tracking",
      "Salary sheet preparation",
      "Income tax and TDS calculation",
    ],
    idealFor: [
      "Organisations with varied salary structures",
      "Businesses managing multiple branches or departments",
      "Teams that need connected payroll and accounting workflows",
    ],
    highlights: [
      "Employee and HR records",
      "Attendance and shift management",
      "IRD-norm TDS calculation",
    ],
    integrations: ["OMS Accounting journal-voucher posting"],
    keywords: [
      "payroll",
      "HR",
      "human resources",
      "employee",
      "salary",
      "attendance",
      "shift",
      "TDS",
      "tax",
      "IRD",
    ],
    images: {
      hero: {
        src: "/products/oms-payroll.png",
        alt: "OMS Payroll diagram showing attendance, leave, employee, shift, salary, and tax modules",
        width: 300,
        height: 300,
      },
      card: {
        src: "/products/oms-payroll.png",
        alt: "OMS Payroll module diagram",
        width: 300,
        height: 300,
      },
    },
    relatedProducts: ["oms-accounting", "hospital-manager"],
    featured: true,
    seoTitle: "OMS Payroll | Payroll and HR Software",
    seoDescription:
      "Manage employee records, attendance, salary sheets, and tax calculations with OMS Payroll by GlobalTech.",
  },
  {
    id: "hospital-manager",
    name: "Hospital Manager",
    slug: "hospital-manager",
    category: "Healthcare",
    tagline: "Hospital processes and departments, connected",
    shortDescription:
      "Coordinate patient records, clinical departments, appointments, purchases, and hospital finances.",
    description:
      "Hospital Manager provides patient registration, electronic medical records, and unique patient identification. Its secured private-cloud application helps hospitals track, record, retrieve, follow, and schedule work across laboratory tests, operation theatre, inpatients, radiology, payments, employees on duty, doctor appointments, and patient follow-up.\n\nThe system also provides an instant profit-and-loss statement for the hospital, with purchasing, store consumption, and asset management capabilities.",
    heroTitle: "Connect patient care with the work behind every department.",
    heroDescription:
      "Bring patient records, appointments, diagnostic workflows, payments, and hospital operations into one management application.",
    features: [
      {
        title: "Patient registration and records",
        description:
          "Create a connected record from registration through the patient's hospital journey.",
        details: [
          "Patient registration with label printing",
          "Electronic medical records",
          "Unique patient identification and follow-up",
        ],
      },
      {
        title: "Department and care coordination",
        description:
          "Track and schedule activity across the hospital's clinical departments.",
        details: [
          "Laboratory tests and radiology",
          "Inpatient and operation-theatre workflows",
          "Doctor appointments and on-duty employees",
        ],
      },
      {
        title: "Hospital administration",
        description:
          "Support day-to-day administration and visibility into hospital business flow.",
        details: [
          "Automatic doctor incentive posting",
          "Patient email and SMS notifications",
          "Instant hospital profit-and-loss statement",
        ],
      },
      {
        title: "Purchasing and stores",
        description:
          "Manage purchasing and internal consumption alongside hospital operations.",
        details: [
          "Indent, purchase order, goods receipt, and purchase",
          "Store consumption",
          "Asset management",
        ],
      },
    ],
    benefits: [
      "Coordinate patient and department workflows in a shared application.",
      "Follow appointments, tests, payments, and patient follow-up.",
      "Review hospital business flow and profit-and-loss information.",
    ],
    useCases: [
      "Patient registration and medical records",
      "Laboratory, radiology, inpatient, and operation-theatre coordination",
      "Doctor appointments and patient follow-up",
      "Hospital purchasing, stores, and assets",
    ],
    idealFor: [
      "Hospitals and healthcare facilities",
      "Hospital administration teams",
      "Organisations coordinating multiple clinical departments",
    ],
    highlights: [
      "Electronic medical records",
      "Private-cloud application",
      "Clinical and administrative modules",
    ],
    integrations: [],
    keywords: [
      "hospital",
      "healthcare",
      "patient",
      "medical records",
      "appointment",
      "radiology",
      "inpatient",
      "operation theatre",
      "hospital management",
    ],
    images: {
      hero: {
        src: "/products/hospital-manager.png",
        alt: "Hospital Manager diagram showing patient registration, laboratory, reports, appointments, invoices, and medical history",
        width: 300,
        height: 300,
      },
      card: {
        src: "/products/hospital-manager.png",
        alt: "Hospital Manager department diagram",
        width: 300,
        height: 300,
      },
    },
    relatedProducts: ["oms-lab", "oms-payroll", "oms-accounting"],
    featured: true,
    seoTitle: "Hospital Manager | Hospital Management Software",
    seoDescription:
      "Connect patient records, appointments, clinical departments, purchasing, and hospital reporting with Hospital Manager.",
  },
  {
    id: "oms-pos",
    name: "OMS POS",
    slug: "oms-pos",
    category: "Retail & Point of Sale",
    tagline: "IRD-certified billing, inventory, and accounts",
    shortDescription:
      "Run point-of-sale billing, inventory, and financial accounts from one or multiple terminals.",
    description:
      "OMS POS is Windows-based billing, inventory management, and accounting software that can be installed on a single computer or across multiple terminals. The OMS Nepal version is certified by Nepal's Inland Revenue Department for tax-invoice billing.\n\nSales invoices, point-of-sale bills, and sales returns cannot be edited or deleted; a cancellation feature is provided instead. Related module activity is audited in the database, and invoice reprints are marked as copies of the original.",
    heroTitle: "Keep checkout, inventory, and accounts in step.",
    heroDescription:
      "A Windows-based point-of-sale system for billing, inventory management, and financial accounts, from one computer to multiple terminals.",
    features: [
      {
        title: "Tax-invoice billing",
        description:
          "Create invoices using the OMS Nepal version certified by IRD for tax-invoice billing.",
        details: [
          "The first invoice print is the tax invoice",
          "Subsequent prints are marked as copies of the original",
          "A report shows how often each invoice has been printed",
        ],
      },
      {
        title: "Inventory and financial accounts",
        description:
          "Manage billing, inventory, and financial accounts in the same POS system.",
        details: [
          "Windows-based software",
          "Install on one computer or multiple terminals",
        ],
      },
      {
        title: "Audited transaction handling",
        description:
          "Preserve a record of transaction activity and use cancellation instead of editing or deleting invoices.",
        details: [
          "Sales invoices, POS bills, and sales returns cannot be edited or deleted",
          "Invoice cancellation feature",
          "Database audit log report",
        ],
      },
      {
        title: "Data backup and access",
        description:
          "Use front-end backup and restore, with application user IDs maintained in SQL Server.",
        details: [
          "Backup and restore from the application front end",
          "Application user IDs maintained in the back-end SQL Server database",
        ],
      },
    ],
    benefits: [
      "Bring checkout billing, inventory, and accounting together.",
      "Support a single-computer setup or multiple terminals.",
      "Keep an audit trail for related module activity and invoice handling.",
    ],
    useCases: [
      "Point-of-sale and tax-invoice billing",
      "Inventory and financial account management",
      "Multi-terminal checkout operations",
      "Invoice cancellation and audit reporting",
    ],
    idealFor: [
      "Retailers and shops",
      "Businesses needing tax-invoice billing in Nepal",
      "Teams operating one or multiple point-of-sale terminals",
    ],
    highlights: [
      "IRD-certified OMS Nepal tax invoicing",
      "Audited invoice activity",
      "Single or multiple terminals",
    ],
    integrations: [],
    keywords: [
      "POS",
      "point of sale",
      "retail",
      "billing",
      "tax invoice",
      "IRD",
      "inventory",
      "terminal",
      "accounts",
      "audit",
    ],
    images: {
      hero: {
        src: "/products/oms-pos.png",
        alt: "Point-of-sale terminal and barcode scanner representing OMS POS",
        width: 735,
        height: 466,
      },
      card: {
        src: "/products/oms-pos.png",
        alt: "OMS POS point-of-sale terminal",
        width: 735,
        height: 466,
      },
    },
    relatedProducts: ["oms-accounting", "e-commerce-solution"],
    featured: true,
    seoTitle: "OMS POS | Billing, Inventory & Accounts Software",
    seoDescription:
      "Explore IRD-certified tax-invoice billing, inventory, and financial accounts management with OMS POS.",
  },
  {
    id: "oms-lab",
    name: "OMS Lab",
    slug: "oms-lab",
    category: "Healthcare",
    tagline: "Pathology reporting with email and mobile notifications",
    shortDescription:
      "Manage patient samples, diagnostic reporting, billing, and report delivery for laboratories.",
    description:
      "OMS Lab is Windows-based client-server pathology reporting and management software for pathology laboratories and diagnostic centres. It supports billing, daily sample collection monitoring, tests, report generation, patient information, fee collection, commission calculations and payments, report delivery, user access monitoring, and management reports.\n\nIts forms were designed with pathology technicians to meet industry standards while remaining user-friendly. Auto-fill helps avoid entering the same information more than once, and the system sends SMS notifications when reports are ready and supports automatic email delivery.",
    heroTitle: "Keep each lab result moving from sample to patient.",
    heroDescription:
      "Manage patient information, samples, diagnostic reports, billing, and report delivery with a pathology-focused system.",
    features: [
      {
        title: "Patient and sample records",
        description:
          "Keep patient information and sample activity together through the testing process.",
        details: [
          "Patient master data and history",
          "Patient test sample receipt",
          "Membership management",
        ],
      },
      {
        title: "Report preparation and delivery",
        description:
          "Manage diagnostic report entry, printing, and delivery to patients.",
        details: [
          "Patient test report delivery management",
          "SMS notification when reports are ready",
          "Automatic emailing",
        ],
      },
      {
        title: "Billing and collection",
        description:
          "Track patient billing and payments alongside laboratory reporting.",
        details: [
          "Patient bill payment management",
          "Fee collection",
          "Commission calculation and payment",
        ],
      },
      {
        title: "Laboratory operations and reporting",
        description:
          "Monitor daily activity, user access, and operational information.",
        details: [
          "Daily sample collection monitoring",
          "Dashboard notifications",
          "Earnings, cash collection, and MIS reports",
        ],
      },
    ],
    benefits: [
      "Follow samples, test reports, billing, and delivery in one workflow.",
      "Notify patients by SMS when test reports are ready and support email delivery.",
      "Reduce repeated entry with auto-fill in technician-informed forms.",
    ],
    useCases: [
      "Pathology and diagnostic-centre management",
      "Sample collection and test report preparation",
      "Patient billing, fee collection, and report delivery",
      "Operational and management reporting",
    ],
    idealFor: [
      "Pathology laboratories",
      "Diagnostic centres",
      "Teams managing patient tests and report delivery",
    ],
    highlights: [
      "Windows-based client-server software",
      "SMS and email report delivery",
      "Technician-informed forms with auto-fill",
    ],
    integrations: [],
    keywords: [
      "laboratory",
      "lab",
      "pathology",
      "diagnostic",
      "patient",
      "sample",
      "test report",
      "SMS",
      "email",
      "billing",
    ],
    images: {
      hero: {
        src: "/products/oms-lab.png",
        alt: "Laboratory equipment and diagnostic testing visual from the OMS Lab product page",
        width: 589,
        height: 465,
      },
      card: {
        src: "/products/oms-lab.png",
        alt: "Laboratory equipment and diagnostic testing",
        width: 589,
        height: 465,
      },
    },
    relatedProducts: ["hospital-manager", "oms-accounting"],
    featured: true,
    seoTitle: "OMS Lab | Pathology & Diagnostic Centre Software",
    seoDescription:
      "Manage patient samples, pathology reports, billing, and email or SMS report notifications with OMS Lab.",
  },
  {
    id: "e-commerce-solution",
    name: "E-Commerce Solution",
    slug: "e-commerce-solution",
    category: "E-Commerce",
    tagline: "Bring your shop online in less than 30 minutes",
    shortDescription:
      "Launch an online shop without managing inventory in two separate places.",
    description:
      "GlobalTech's E-Commerce Solution is presented as a way to bring a shop online in less than 30 minutes, without the added time of developing a website or managing inventory at two locations. The source product page invites prospective customers to request a walkthrough tailored to their organisation.",
    heroTitle: "Take your shop online without doubling the inventory work.",
    heroDescription:
      "Bring your shop online in less than 30 minutes, without managing inventory in two different places.",
    features: [
      {
        title: "A quicker route to an online shop",
        description:
          "The product page describes getting a shop online in less than 30 minutes, without first developing a website from scratch.",
        details: [
          "Bring an existing shop online",
          "Avoid the extra time of getting a website developed",
        ],
      },
      {
        title: "Inventory without a second copy",
        description:
          "Keep the work of managing inventory in one place rather than maintaining it at two locations.",
        details: [
          "Avoid managing inventory in two separate places",
          "Ask the GlobalTech team for a product walkthrough",
        ],
      },
    ],
    benefits: [
      "Move a shop online without starting with a separate website development project.",
      "Avoid maintaining inventory in two different places.",
      "See the solution in a walkthrough with the GlobalTech team.",
    ],
    useCases: [
      "Bringing a shop online",
      "Connecting an existing shop's inventory with online selling",
    ],
    idealFor: [
      "Shop owners exploring online sales",
      "Retail teams looking to avoid duplicate inventory management",
    ],
    highlights: [
      "Online shop setup",
      "Shared inventory management",
      "Product walkthrough available",
    ],
    integrations: [],
    keywords: [
      "e-commerce",
      "ecommerce",
      "online shop",
      "online store",
      "retail",
      "inventory",
      "website",
    ],
    images: {
      hero: {
        src: "/products/e-commerce-solution.png",
        alt: "Example commerce storefront shown on the E-Commerce Solution product page",
        width: 1349,
        height: 587,
      },
      card: {
        src: "/products/e-commerce-solution.png",
        alt: "Example commerce storefront shown on the E-Commerce Solution product page",
        width: 1349,
        height: 587,
      },
    },
    relatedProducts: ["oms-pos", "oms-accounting"],
    featured: true,
    seoTitle: "E-Commerce Solution | Bring Your Shop Online",
    seoDescription:
      "Explore GlobalTech's e-commerce solution for bringing a shop online without managing inventory in two places.",
  },
];

export function getAllProducts() {
  return products;
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getRelatedProducts(product: Product | string) {
  const currentProduct =
    typeof product === "string" ? getProductBySlug(product) : product;

  if (!currentProduct) return [];

  return currentProduct.relatedProducts
    .map((slug) => getProductBySlug(slug))
    .filter((related): related is Product => Boolean(related));
}
