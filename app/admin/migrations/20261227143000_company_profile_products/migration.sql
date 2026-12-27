UPDATE "Product"
SET
  "tagline" = 'Web-based accounting across branches and business units',
  "shortDescription" = 'Use a browser and internet connection to access accounting information across accounts, branches, stores, factories, marketing, and HR and payroll teams.',
  "description" = E'The company profile presents OMS Accounting as web-based software. It says teams can use the system through an internet connection and browser without installing, configuring, or managing software on each client computer.\n\nThe product illustration shows account and administrator access alongside branches, stores, factories, marketing, and HR and payroll. The profile also shows party summaries, customer and item information, and monthly or quarterly sales reports.',
  "heroTitle" = 'Web-based accounting for connected teams.',
  "heroDescription" = 'Access accounting information through a browser and connect work across branches and business units.',
  "features" = '[{"title":"Browser-based access","description":"Use the online system with an internet connection and a browser.","details":["No client-computer installation is described in the profile","Access from desktop or other browser-capable devices"]},{"title":"Business unit coverage","description":"The product illustration includes roles and activity across the organisation.","details":["Accounts and administration","Branches, stores, factories, and marketing","HR and payroll"]},{"title":"Accounting reports","description":"Review summaries and sales information shown in the product profile.","details":["Party summary","Customer and item information","Monthly and quarterly sales reports"]}]'::JSONB,
  "benefits" = ARRAY['Access the web-based system through a browser.','Bring accounting work across the business units shown in the company profile.','Review party, customer, item, and sales summaries.']::TEXT[],
  "useCases" = ARRAY['Web-based accounting access','Accounting across branches and business units','Party, customer, and item summaries','Monthly and quarterly sales reporting']::TEXT[],
  "idealFor" = ARRAY['Organisations with multiple business units','Teams looking for browser-based accounting access']::TEXT[],
  "highlights" = ARRAY['Web-based access','Branch and business-unit coverage','Sales and party summaries']::TEXT[],
  "integrations" = ARRAY[]::TEXT[],
  "keywords" = ARRAY['OMS Accounting','web accounting','browser-based accounting','branches','sales reports']::TEXT[],
  "seoTitle" = 'OMS Accounting | Web-Based Accounting Software',
  "seoDescription" = 'Explore the web-based accounting and reporting capabilities shown for OMS Accounting in the GlobalTech company profile.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'oms-accounting';

UPDATE "Product"
SET
  "tagline" = 'Employee records, attendance, and payroll in one workflow',
  "shortDescription" = 'Manage employee details, attendance, shifts, salary sheets, leave, tax, travel, appraisal, and other HR processes, with journal-voucher posting to OMS Accounting.',
  "description" = E'OMS Payroll brings employee records and payroll processes together. The company profile lists employee documents, attendance and machine integration, shift and overtime management, dynamic salary sheets, tax slabs, and payslips sent by SMS or email.\n\nIt also lists journal-voucher posting to OMS Accounting, leave and travel management, retirement and appraisal records, employee advances and loans, official calendar setup, event management, and employee login for leave entry and approval.',
  "heroTitle" = 'Coordinate employee records and payroll processes.',
  "heroDescription" = 'Manage attendance, salary sheets, leave, tax, travel, and other employee processes in OMS Payroll.',
  "features" = '[{"title":"Employee records","description":"Maintain employee details and documents for payroll and HR processes.","details":["Employee information and documents","Retirement and appraisal records","Advances and loans"]},{"title":"Attendance and shifts","description":"Record attendance and manage working time.","details":["Daily attendance with machine integration","Shift management","Overtime management"]},{"title":"Salary and tax","description":"Prepare salary information and send payslips to employees.","details":["Dynamic salary sheets","Tax slab setup and employee tax records","Payslip delivery by SMS or email","Journal-voucher posting to OMS Accounting"]},{"title":"Leave and employee services","description":"Coordinate employee requests, events, and related processes.","details":["Leave management and employee leave entry","Travel and tour management","Official calendar and event management","Employee login and leave approval"]}]'::JSONB,
  "benefits" = ARRAY['Keep employee documents and HR records together.','Coordinate attendance, shifts, overtime, salary sheets, and tax.','Connect payroll journal vouchers with OMS Accounting.','Give employees a route to enter leave requests and receive payslips.']::TEXT[],
  "useCases" = ARRAY['Employee record management','Attendance and shift administration','Salary sheet and tax processing','Leave, travel, appraisal, and employee advances']::TEXT[],
  "idealFor" = ARRAY['Organisations managing employee payroll and HR processes','Teams coordinating attendance, shifts, and leave','Businesses using OMS Accounting']::TEXT[],
  "highlights" = ARRAY['Attendance machine integration','Dynamic salary sheets','SMS and email payslips','OMS Accounting journal-voucher posting']::TEXT[],
  "integrations" = ARRAY['OMS Accounting journal-voucher posting']::TEXT[],
  "keywords" = ARRAY['OMS Payroll','payroll','employee records','attendance','salary sheet','leave','tax slab','HR']::TEXT[],
  "seoTitle" = 'OMS Payroll | Employee and Payroll Management',
  "seoDescription" = 'Manage employee records, attendance, shifts, salary sheets, tax, leave, and other HR processes with OMS Payroll.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'oms-payroll';

UPDATE "Product"
SET
  "tagline" = 'Patient records and hospital operations',
  "shortDescription" = 'Coordinate patient registration, medical history, appointments, diagnostics, purchasing, stores, assets, and hospital reporting.',
  "description" = E'Hospital Manager is described in the company profile as a modular hospital management system. The listed capabilities include patient registration with label printing, unique patient IDs, electronic medical records, appointments, patient history, and MIS reporting.\n\nThe profile also lists doctor incentive posting, email and SMS notices, purchase indents, purchase orders and goods received notes, stores and assets, integrated laboratory and pathology work, and government reports.',
  "heroTitle" = 'Connect patient records with hospital operations.',
  "heroDescription" = 'Manage registration, medical history, appointments, purchasing, diagnostic workflows, stores, and reporting.',
  "features" = '[{"title":"Patient registration and records","description":"Create and maintain patient records through the hospital workflow.","details":["Patient registration with label printing","Unique patient identification","Electronic medical records and patient history"]},{"title":"Appointments and communication","description":"Coordinate appointments and notices for patients and hospital staff.","details":["Patient appointments","Email and SMS notices","Doctor incentive posting"]},{"title":"Purchasing and hospital resources","description":"Manage purchasing, stores, and assets as part of hospital operations.","details":["Indent, purchase order, and goods received note workflows","Stores and asset management"]},{"title":"Diagnostics and reporting","description":"Connect diagnostic work with hospital reporting.","details":["Integrated laboratory and pathology workflows","Government reports","MIS reporting"]}]'::JSONB,
  "benefits" = ARRAY['Keep registration and electronic patient records together.','Coordinate appointments, notices, purchases, stores, and assets.','Connect laboratory and pathology work with hospital operations.','Prepare the hospital reports listed in the company profile.']::TEXT[],
  "useCases" = ARRAY['Patient registration and medical history','Appointments and patient notices','Hospital purchasing, stores, and assets','Laboratory, pathology, and hospital reporting']::TEXT[],
  "idealFor" = ARRAY['Hospitals','Healthcare organisations coordinating multiple departments']::TEXT[],
  "highlights" = ARRAY['Patient registration with label printing','Electronic medical records','Purchasing and stores','Integrated laboratory and pathology workflows']::TEXT[],
  "integrations" = ARRAY['Laboratory and pathology workflows']::TEXT[],
  "keywords" = ARRAY['Hospital Manager','hospital management','patient registration','medical records','appointments','pathology','MIS reports']::TEXT[],
  "seoTitle" = 'Hospital Manager | Hospital Operations Software',
  "seoDescription" = 'Coordinate patient records, appointments, diagnostics, purchasing, stores, assets, and reporting with Hospital Manager.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'hospital-manager';

UPDATE "Product"
SET
  "tagline" = 'Point-of-sale product listed in the company profile',
  "shortDescription" = 'OMS POS appears in the GlobalTech product portfolio. The supplied company profile does not specify its current feature set.',
  "description" = 'The GlobalTech company profile lists OMS POS in its product portfolio but does not provide a dedicated description or feature list for this product. Contact GlobalTech to confirm its current specifications.',
  "heroTitle" = 'OMS POS',
  "heroDescription" = 'A point-of-sale product listed in the GlobalTech company profile. Contact GlobalTech for current product details.',
  "features" = '[]'::JSONB,
  "benefits" = ARRAY[]::TEXT[],
  "useCases" = ARRAY[]::TEXT[],
  "idealFor" = ARRAY[]::TEXT[],
  "highlights" = ARRAY[]::TEXT[],
  "integrations" = ARRAY[]::TEXT[],
  "keywords" = ARRAY['OMS POS','point of sale']::TEXT[],
  "seoTitle" = 'OMS POS | GlobalTech',
  "seoDescription" = 'OMS POS is listed in the GlobalTech company profile. Contact GlobalTech for current product specifications.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'oms-pos';

UPDATE "Product"
SET
  "tagline" = 'OMS Lab product listing',
  "shortDescription" = 'OMS Lab appears in the GlobalTech product portfolio. The supplied company profile does not specify its current feature set.',
  "description" = 'The GlobalTech company profile lists OMS Lab in its product portfolio but does not provide a dedicated description or feature list for this product. Contact GlobalTech to confirm its current specifications.',
  "heroTitle" = 'OMS Lab',
  "heroDescription" = 'A laboratory product listed in the GlobalTech company profile. Contact GlobalTech for current product details.',
  "features" = '[]'::JSONB,
  "benefits" = ARRAY[]::TEXT[],
  "useCases" = ARRAY[]::TEXT[],
  "idealFor" = ARRAY[]::TEXT[],
  "highlights" = ARRAY[]::TEXT[],
  "integrations" = ARRAY[]::TEXT[],
  "keywords" = ARRAY['OMS Lab','laboratory']::TEXT[],
  "seoTitle" = 'OMS Lab | GlobalTech',
  "seoDescription" = 'OMS Lab is listed in the GlobalTech company profile. Contact GlobalTech for current product specifications.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'oms-lab';

UPDATE "Product"
SET
  "name" = 'E-Commerce Solution',
  "tagline" = 'eCommerce in the OMS product portfolio',
  "shortDescription" = 'The company profile lists eCommerce in the OMS product portfolio and identifies eCommerce as an ERP integration.',
  "description" = 'The GlobalTech company profile lists eCommerce as a product in its OMS portfolio and names eCommerce integration among the connections offered with OMS Web ERP. It does not provide a separate feature list for the eCommerce product. Contact GlobalTech to confirm its current specifications.',
  "heroTitle" = 'eCommerce in the OMS portfolio.',
  "heroDescription" = 'The company profile lists eCommerce alongside GlobalTech OMS products and as an OMS Web ERP integration.',
  "features" = '[]'::JSONB,
  "benefits" = ARRAY[]::TEXT[],
  "useCases" = ARRAY[]::TEXT[],
  "idealFor" = ARRAY[]::TEXT[],
  "highlights" = ARRAY['Listed in the OMS product portfolio','Named as an OMS Web ERP integration']::TEXT[],
  "integrations" = ARRAY['OMS Web ERP']::TEXT[],
  "keywords" = ARRAY['eCommerce','e-commerce','OMS Web ERP']::TEXT[],
  "seoTitle" = 'eCommerce | GlobalTech OMS',
  "seoDescription" = 'Explore the eCommerce offering listed in the GlobalTech OMS portfolio and confirm current product details with GlobalTech.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'e-commerce-solution';

INSERT INTO "Product" (
  "name", "slug", "categoryId", "tagline", "shortDescription", "description",
  "heroTitle", "heroDescription", "features", "benefits", "useCases", "idealFor",
  "highlights", "integrations", "keywords", "featured", "seoTitle", "seoDescription",
  "published", "publishedAt", "position", "updatedAt"
)
SELECT
  'OMS Web ERP', 'oms-web-erp', c."id",
  'ERP modules for finance, operations, and business management',
  'Coordinate finance, sales, HR payroll, budgeting, purchasing, inventory, production, fixed assets, and supply chain processes.',
  E'The company profile describes OMS Web ERP as an ERP solution for growing businesses. It lists finance, CRM, sales, HR payroll, budgeting, purchasing, inventory, production, fixed assets, and supply chain modules.\n\nThe profile also lists integrations with mobile apps, SMS and email, eCommerce, CRM, and HRM.',
  'Connect core business processes with OMS Web ERP.',
  'Manage the ERP modules listed in the GlobalTech company profile and connect them with mobile apps and messaging.',
  '[{"title":"ERP modules","description":"Bring the business functions listed in the profile into one ERP offering.","details":["Finance and sales","CRM and HR payroll","Budgeting and purchasing","Inventory, production, fixed assets, and supply chain"]},{"title":"Connected services","description":"Connect the ERP with the channels and business systems named in the profile.","details":["Mobile apps","SMS and email","eCommerce, CRM, and HRM"]}]'::JSONB,
  ARRAY['Coordinate core business processes across ERP modules.','Connect the ERP with the mobile, messaging, and business systems listed in the profile.']::TEXT[],
  ARRAY['Financial control','Sales and purchasing','Inventory and production','Supply chain and business operations']::TEXT[],
  ARRAY['Growing businesses seeking an ERP system']::TEXT[],
  ARRAY['Finance, sales, and CRM','HR payroll and budgeting','Purchasing, inventory, and production','Fixed assets and supply chain']::TEXT[],
  ARRAY['Mobile apps','SMS and email','eCommerce','CRM','HRM']::TEXT[],
  ARRAY['OMS Web ERP','ERP','finance','sales','purchase','inventory','production','supply chain','CRM','HR payroll']::TEXT[],
  FALSE, 'OMS Web ERP | Organization Management System',
  'Explore the finance, operations, HR, inventory, production, and supply chain modules listed for OMS Web ERP.',
  TRUE, CURRENT_TIMESTAMP, 9, CURRENT_TIMESTAMP
FROM "Category" c WHERE c."slug" = 'business-management'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" (
  "name", "slug", "categoryId", "tagline", "shortDescription", "description",
  "heroTitle", "heroDescription", "features", "benefits", "useCases", "idealFor",
  "highlights", "integrations", "keywords", "featured", "seoTitle", "seoDescription",
  "published", "publishedAt", "position", "updatedAt"
)
SELECT
  'Smart Salesman', 'smart-salesman', c."id",
  'Mobile order entry and field-sales reporting',
  'Record live mobile orders, sync them with the office, and review secondary sales, route coverage, productivity, targets, and achievements.',
  'The company profile describes SmartSalesman as a mobile app for field sales. It lists live order entry, office notifications for synced orders, accounting software integration, secondary sales tracking, route coverage and productivity, target and achievement reports, and live location and daily route reports.',
  'Keep field orders and sales activity connected.',
  'Record orders from mobile and review the field-sales reporting listed in the company profile.',
  '[{"title":"Mobile order entry","description":"Record live orders from a mobile device and notify the office when orders sync.","details":["Live order entry from mobile","Office notification of synced orders","Accounting software integration"]},{"title":"Field-sales monitoring","description":"Review sales activity, route coverage, and performance.","details":["Secondary sales tracking","Route coverage and productivity","Live location and daily route reports"]},{"title":"Targets and achievements","description":"Review sales targets and achievement reports.","details":["Salesman target reports","Achievement reports"]}]'::JSONB,
  ARRAY['Record field orders from mobile.','Review route activity and sales performance.','Connect synced orders with office accounting software.']::TEXT[],
  ARRAY['Mobile order entry','Secondary sales tracking','Route coverage and productivity reporting','Target and achievement reporting']::TEXT[],
  ARRAY['Field-sales teams']::TEXT[],
  ARRAY['Live order entry','Accounting software integration','Live location and daily route reporting']::TEXT[],
  ARRAY['Accounting software']::TEXT[],
  ARRAY['Smart Salesman','mobile order entry','field sales','route coverage','secondary sales']::TEXT[],
  FALSE, 'Smart Salesman | Mobile Sales Order App',
  'Record mobile sales orders and review route, productivity, target, and achievement reports with Smart Salesman.',
  TRUE, CURRENT_TIMESTAMP, 10, CURRENT_TIMESTAMP
FROM "Category" c WHERE c."slug" = 'business-management'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" (
  "name", "slug", "categoryId", "tagline", "shortDescription", "description",
  "heroTitle", "heroDescription", "features", "benefits", "useCases", "idealFor",
  "highlights", "integrations", "keywords", "featured", "seoTitle", "seoDescription",
  "published", "publishedAt", "position", "updatedAt"
)
SELECT
  'Smart Manager', 'smart-manager', c."id",
  'Business activity and MIS reports on mobile',
  'View accounting activity, business growth, and graphical management information reports on a smartphone.',
  'The company profile describes SmartManager as a mobile app for reviewing accounting activity and business growth. It lists live accounting activity reports and graphical MIS reports on a smartphone, available from different locations.',
  'Review business reports while away from the office.',
  'View the live accounting activity and graphical MIS reports listed for SmartManager in the company profile.',
  '[{"title":"Accounting activity","description":"Review live reports of accounting activities on a smartphone.","details":["Live accounting activity reports"]},{"title":"Business and MIS reporting","description":"View business growth and graphical management information reports.","details":["Business growth views","Graphical MIS reports","Smartphone access from different locations"]}]'::JSONB,
  ARRAY['Review accounting activity on a smartphone.','View business growth and graphical MIS reports while away from the office.']::TEXT[],
  ARRAY['Mobile accounting reports','Business growth review','Graphical MIS reporting']::TEXT[],
  ARRAY['Managers who need mobile access to the listed reports']::TEXT[],
  ARRAY['Live accounting activity reports','Graphical MIS reports on smartphone']::TEXT[],
  ARRAY[]::TEXT[],
  ARRAY['Smart Manager','mobile MIS reports','accounting reports','business growth']::TEXT[],
  FALSE, 'Smart Manager | Mobile Business Reports',
  'Review accounting activity, business growth, and graphical MIS reports on a smartphone with Smart Manager.',
  TRUE, CURRENT_TIMESTAMP, 11, CURRENT_TIMESTAMP
FROM "Category" c WHERE c."slug" = 'business-management'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" (
  "name", "slug", "categoryId", "tagline", "shortDescription", "description",
  "heroTitle", "heroDescription", "features", "benefits", "useCases", "idealFor",
  "highlights", "integrations", "keywords", "featured", "seoTitle", "seoDescription",
  "published", "publishedAt", "position", "updatedAt"
)
SELECT
  'OMS Construction ERP', 'oms-construction-erp', c."id",
  'Project estimation, materials, contracts, and project accounts',
  'Coordinate project estimation and costing with engineering, material management, tendering, contracts, fixed assets, and project accounting.',
  E'The company profile presents OMS Construction ERP as a project management system for estimation, cost analysis, work execution, material requirements and consumption, and asset mobilisation.\n\nIts listed areas include engineering and BOQ, project budgeting, material requisitions and stock reconciliation, tender and bid management, contract monitoring and work orders, fixed assets, and financial accounting for project costs and profitability.',
  'Coordinate project work from estimate through accounts.',
  'Manage the engineering, material, tender, contract, asset, and accounting processes listed in the company profile.',
  '[{"title":"Engineering and project planning","description":"Plan projects and manage work breakdown and estimates.","details":["Project and work breakdown structure","BOQ management and rate analysis","Project costing and budgeting","Estimate revisions"]},{"title":"Material management","description":"Coordinate material requirements and movement at project sites.","details":["Requisitions and indents from project plans","Site issue slips","Goods received notes and issue tracking","Stock reconciliation"]},{"title":"Tender and contract management","description":"Track tenders, bids, contracts, and work orders.","details":["Inward and outward tenders","Version and bid tracking","Joint venture and subcontract management","Contract monitoring and work orders"]},{"title":"Assets and project accounting","description":"Track project assets, expenses, and financial activity.","details":["Asset register, warranty, maintenance, and insurance","Asset tracking and planning","Cash indents and labour payments","Project accounting, trails, and profitability"]}]'::JSONB,
  ARRAY['Coordinate project estimates, materials, and work execution.','Track tenders, contracts, assets, and project financial activity.']::TEXT[],
  ARRAY['Project estimation and BOQ','Material requisitions and stock reconciliation','Tender and contract management','Project accounts and profitability']::TEXT[],
  ARRAY['Construction and project-based organisations']::TEXT[],
  ARRAY['Engineering and BOQ','Material management','Tender and contract management','Project assets and accounting']::TEXT[],
  ARRAY[]::TEXT[],
  ARRAY['OMS Construction ERP','construction management','project costing','BOQ','tender management','project accounting']::TEXT[],
  FALSE, 'OMS Construction ERP | Project Management Software',
  'Coordinate construction project planning, materials, tenders, contracts, assets, and project accounts.',
  TRUE, CURRENT_TIMESTAMP, 12, CURRENT_TIMESTAMP
FROM "Category" c WHERE c."slug" = 'business-management'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" (
  "name", "slug", "categoryId", "tagline", "shortDescription", "description",
  "heroTitle", "heroDescription", "features", "benefits", "useCases", "idealFor",
  "highlights", "integrations", "keywords", "featured", "seoTitle", "seoDescription",
  "published", "publishedAt", "position", "updatedAt"
)
SELECT
  'OMS F&B', 'oms-fb', c."id",
  'Restaurant, bar, and club food and beverage management',
  'Manage food and beverage orders, kitchen printing, invoices, inventory, tables, mobile orders, and sales reporting.',
  E'The company profile describes OMS F&B as restaurant management software for restaurants, bars, and clubs. It lists single-screen ordering, kitchen and bar order printing, pre-invoices and invoices, inventory and stock management, OMS Accounting integration, day-closing notices, mobile or tablet ordering, and sales MIS reports.\n\nThe profile also shows table booking and reservation, guest counts and table status, table transfer, merge and split, kitchen display, waiter tablet orders, and performance reporting.',
  'Coordinate orders from the dining room to the kitchen.',
  'Manage the food and beverage workflows listed in the company profile, from orders and table service to inventory and reports.',
  '[{"title":"Ordering and kitchen service","description":"Manage orders and send kitchen and bar tickets for preparation.","details":["Single-screen food and beverage ordering","Kitchen and bar order printing","Kitchen display","Waiter orders from tablet or mobile app"]},{"title":"Billing and tables","description":"Prepare bills and manage table service.","details":["Pre-invoice and invoice printing","Table booking and reservation","Guest count and table status","Table transfer, merge, and split"]},{"title":"Inventory and reporting","description":"Connect stock, accounting, and sales information.","details":["Inventory and stock management","OMS Accounting integration","Day-closing SMS or email","Sales MIS and performance reports"]}]'::JSONB,
  ARRAY['Coordinate table orders and kitchen or bar preparation.','Connect billing and stock workflows with OMS Accounting.','Review sales and day-closing information.']::TEXT[],
  ARRAY['Restaurant and bar order management','Kitchen and bar ticket printing','Table reservation and service','Stock and sales reporting']::TEXT[],
  ARRAY['Restaurants','Bars','Clubs']::TEXT[],
  ARRAY['Kitchen and bar order printing','Table booking and management','OMS Accounting integration','Mobile or tablet ordering']::TEXT[],
  ARRAY['OMS Accounting']::TEXT[],
  ARRAY['OMS F&B','restaurant management','food and beverage','table management','KOT','BOT','inventory']::TEXT[],
  FALSE, 'OMS F&B | Restaurant Management Software',
  'Manage restaurant orders, kitchen tickets, tables, inventory, billing, and sales reporting with OMS F&B.',
  TRUE, CURRENT_TIMESTAMP, 13, CURRENT_TIMESTAMP
FROM "Category" c WHERE c."slug" = 'retail-point-of-sale'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" (
  "name", "slug", "categoryId", "tagline", "shortDescription", "description",
  "heroTitle", "heroDescription", "features", "benefits", "useCases", "idealFor",
  "highlights", "integrations", "keywords", "featured", "seoTitle", "seoDescription",
  "published", "publishedAt", "position", "updatedAt"
)
SELECT
  'OMS Fixed Assets', 'oms-fixed-assets', c."id",
  'Asset records, allocation, and lifecycle tracking',
  'Track asset details, locations, allocation, depreciation, insurance, repairs, valuation, and related costs throughout the asset lifecycle.',
  'The company profile describes OMS Fixed Assets as a system for controlling and tracking assets throughout their lifetime. It lists asset images, purchase and warranty records, insurance, location and allocation, depreciation and valuation, repair history, maintenance, fuel and mileage, EMI scheduling, and integration with OMS Accounting.',
  'Keep asset history and costs together.',
  'Track the asset, insurance, depreciation, allocation, and repair details listed in the company profile.',
  '[{"title":"Asset register and history","description":"Maintain asset records and review their status and history.","details":["Asset listing and images","Purchase and warranty records","Asset location and allocation"]},{"title":"Costs and depreciation","description":"Track asset values and related costs.","details":["Depreciation and asset valuation","Class pools","Fuel and mileage","EMI scheduling"]},{"title":"Insurance and maintenance","description":"Keep insurance and repair information with the asset record.","details":["Insurance records and renewal alerts","Maintenance and repair history","Asset expenses"]},{"title":"Accounting connection","description":"Connect asset management with OMS Accounting.","details":["OMS Accounting integration"]}]'::JSONB,
  ARRAY['Review asset history and location in one record.','Track insurance, maintenance, depreciation, and valuation details.','Connect asset information with OMS Accounting.']::TEXT[],
  ARRAY['Asset register management','Asset allocation and location tracking','Insurance and maintenance records','Depreciation and valuation reporting']::TEXT[],
  ARRAY['Organisations managing business assets']::TEXT[],
  ARRAY['Asset history and images','Insurance renewal alerts','Depreciation and valuation','OMS Accounting integration']::TEXT[],
  ARRAY['OMS Accounting']::TEXT[],
  ARRAY['OMS Fixed Assets','asset management','depreciation','asset register','insurance','maintenance']::TEXT[],
  FALSE, 'OMS Fixed Assets | Asset Management Software',
  'Track asset records, allocation, insurance, maintenance, depreciation, valuation, and accounting integration.',
  TRUE, CURRENT_TIMESTAMP, 14, CURRENT_TIMESTAMP
FROM "Category" c WHERE c."slug" = 'business-management'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Product" (
  "name", "slug", "categoryId", "tagline", "shortDescription", "description",
  "heroTitle", "heroDescription", "features", "benefits", "useCases", "idealFor",
  "highlights", "integrations", "keywords", "featured", "seoTitle", "seoDescription",
  "published", "publishedAt", "position", "updatedAt"
)
SELECT
  'OMS CRM', 'oms-crm', c."id",
  'Customer interactions, sales, and service management',
  'Manage customer interactions across sales and service, with leads, follow-ups, support assignments, feedback, and service records.',
  E'The company profile describes OMS CRM as a system for managing customer interactions across sales and service. It lists leads and inquiries, a dashboard to-do list, follow-up and expiry alerts, technical care, job assignment and closure, and customer feedback.\n\nIt also lists records and alerts for annual maintenance contracts, support, and licences.',
  'Keep customer sales and service interactions connected.',
  'Manage the lead, follow-up, support, and service-record workflows listed in the company profile.',
  '[{"title":"Leads and follow-up","description":"Track customer enquiries and the next steps for each lead.","details":["Leads and inquiries","Dashboard to-do list","Follow-up and expiry alerts"]},{"title":"Technical service","description":"Assign and track technical support work.","details":["Technical care","Job assignment and closure","Customer feedback"]},{"title":"Support records","description":"Maintain service and contract records with alerts.","details":["Annual maintenance contract records","Support and licence records","Related alerts"]}]'::JSONB,
  ARRAY['Keep customer sales and service interactions together.','Track follow-ups, assigned support jobs, and customer feedback.','Review contract and licence records with alerts.']::TEXT[],
  ARRAY['Lead and inquiry tracking','Customer follow-up','Technical support job management','Contract, support, and licence records']::TEXT[],
  ARRAY['Organisations managing customer sales and service interactions']::TEXT[],
  ARRAY['Leads and inquiry tracking','Follow-up alerts','Support job assignment','AMC and licence records']::TEXT[],
  ARRAY[]::TEXT[],
  ARRAY['OMS CRM','customer relationship management','leads','follow-up','technical support','AMC']::TEXT[],
  FALSE, 'OMS CRM | Customer Relationship Management',
  'Manage leads, customer follow-ups, technical service jobs, feedback, and support records with OMS CRM.',
  TRUE, CURRENT_TIMESTAMP, 15, CURRENT_TIMESTAMP
FROM "Category" c WHERE c."slug" = 'business-management'
ON CONFLICT ("slug") DO NOTHING;

UPDATE "Product"
SET "published" = FALSE, "featured" = FALSE, "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'test-product' AND "name" = 'Test product';

INSERT INTO "ProductImage" ("productId", "role", "src", "alt", "width", "height", "updatedAt")
SELECT p."id", source."role"::"ProductImageRole", source."src", source."alt", source."width", source."height", CURRENT_TIMESTAMP
FROM (VALUES
  ('oms-accounting', 'HERO', '/products/oms-accounting-profile.png', 'OMS Accounting illustration from the GlobalTech company profile', 1000, 470),
  ('oms-accounting', 'CARD', '/products/oms-accounting-profile.png', 'OMS Accounting illustration from the GlobalTech company profile', 1000, 470),
  ('oms-payroll', 'HERO', '/products/oms-payroll-profile.png', 'OMS Payroll module diagram from the GlobalTech company profile', 600, 650),
  ('oms-payroll', 'CARD', '/products/oms-payroll-profile.png', 'OMS Payroll module diagram from the GlobalTech company profile', 600, 650),
  ('hospital-manager', 'HERO', '/products/hospital-manager-profile.png', 'Hospital Manager workflow diagram from the GlobalTech company profile', 500, 600),
  ('hospital-manager', 'CARD', '/products/hospital-manager-profile.png', 'Hospital Manager workflow diagram from the GlobalTech company profile', 500, 600),
  ('oms-pos', 'HERO', '/products/oms-pos-profile.png', 'OMS POS product mark from the GlobalTech company profile', 175, 175),
  ('oms-pos', 'CARD', '/products/oms-pos-profile.png', 'OMS POS product mark from the GlobalTech company profile', 175, 175),
  ('oms-lab', 'HERO', '/products/oms-lab-profile.png', 'OMS Lab product mark from the GlobalTech company profile', 200, 200),
  ('oms-lab', 'CARD', '/products/oms-lab-profile.png', 'OMS Lab product mark from the GlobalTech company profile', 200, 200),
  ('e-commerce-solution', 'HERO', '/products/e-commerce-solution-profile.png', 'eCommerce product mark from the GlobalTech company profile', 195, 190),
  ('e-commerce-solution', 'CARD', '/products/e-commerce-solution-profile.png', 'eCommerce product mark from the GlobalTech company profile', 195, 190),
  ('oms-web-erp', 'HERO', '/products/oms-web-erp-profile.png', 'OMS Web ERP title banner from the GlobalTech company profile', 1100, 270),
  ('oms-web-erp', 'CARD', '/products/oms-web-erp-profile.png', 'OMS Web ERP title banner from the GlobalTech company profile', 1100, 270),
  ('smart-salesman', 'HERO', '/products/smart-salesman-profile.png', 'Smart Salesman brochure illustration from the GlobalTech company profile', 520, 980),
  ('smart-salesman', 'CARD', '/products/smart-salesman-profile.png', 'Smart Salesman brochure illustration from the GlobalTech company profile', 520, 980),
  ('smart-manager', 'HERO', '/products/smart-manager-profile.png', 'Smart Manager brochure illustration from the GlobalTech company profile', 540, 980),
  ('smart-manager', 'CARD', '/products/smart-manager-profile.png', 'Smart Manager brochure illustration from the GlobalTech company profile', 540, 980),
  ('oms-construction-erp', 'HERO', '/products/construction-erp-profile.png', 'OMS Construction ERP module diagram from the GlobalTech company profile', 800, 310),
  ('oms-construction-erp', 'CARD', '/products/construction-erp-profile.png', 'OMS Construction ERP module diagram from the GlobalTech company profile', 800, 310),
  ('oms-fb', 'HERO', '/products/oms-fb-profile.png', 'OMS F&B product mark from the GlobalTech company profile', 170, 170),
  ('oms-fb', 'CARD', '/products/oms-fb-profile.png', 'OMS F&B product mark from the GlobalTech company profile', 170, 170),
  ('oms-fixed-assets', 'HERO', '/products/oms-fixed-assets-profile.png', 'OMS Fixed Assets module diagram from the GlobalTech company profile', 410, 450),
  ('oms-fixed-assets', 'CARD', '/products/oms-fixed-assets-profile.png', 'OMS Fixed Assets module diagram from the GlobalTech company profile', 410, 450),
  ('oms-crm', 'HERO', '/products/oms-crm-profile.png', 'OMS CRM relationship diagram from the GlobalTech company profile', 440, 370),
  ('oms-crm', 'CARD', '/products/oms-crm-profile.png', 'OMS CRM relationship diagram from the GlobalTech company profile', 440, 370)
) AS source("slug", "role", "src", "alt", "width", "height")
JOIN "Product" p ON p."slug" = source."slug"
ON CONFLICT ("productId", "role") DO UPDATE SET
  "src" = EXCLUDED."src",
  "alt" = EXCLUDED."alt",
  "width" = EXCLUDED."width",
  "height" = EXCLUDED."height",
  "updatedAt" = CURRENT_TIMESTAMP;

INSERT INTO "ProductRelation" ("productId", "relatedProductId", "position")
SELECT product.id, related.id, source.position
FROM (VALUES
  ('oms-web-erp', 'oms-accounting', 0),
  ('oms-web-erp', 'oms-payroll', 1),
  ('oms-web-erp', 'oms-crm', 2),
  ('smart-salesman', 'oms-accounting', 0),
  ('smart-manager', 'oms-accounting', 0),
  ('oms-construction-erp', 'oms-accounting', 0),
  ('oms-fb', 'oms-accounting', 0),
  ('oms-fb', 'oms-pos', 1),
  ('oms-fixed-assets', 'oms-accounting', 0)
) AS source(product_slug, related_slug, position)
JOIN "Product" product ON product."slug" = source.product_slug
JOIN "Product" related ON related."slug" = source.related_slug
ON CONFLICT ("productId", "relatedProductId") DO NOTHING;
