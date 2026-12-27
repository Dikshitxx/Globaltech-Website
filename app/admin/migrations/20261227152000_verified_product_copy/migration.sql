UPDATE "Product"
SET
  "tagline" = 'Pathology and diagnostic-centre software with reports by email and mobile notification',
  "shortDescription" = 'Automates pathology-lab operations end to end — billing, sample collection monitoring, test report generation, patient information management, fee collection, commission calculation, and report delivery, with SMS and email notification when reports are ready.',
  "description" = E'OMS Lab is Windows-based client-server pathology reporting and management software for pathology laboratories and diagnostic centres. It automates billing, daily sample collection monitoring, pathology tests, test report generation, patient information, diagnostic report entry, fee collection, commission calculation and payment, bill and report printing, report delivery, user access monitoring, earnings, cash collection, and MIS reports.\n\nThe product page says its forms were designed with expert pathology technicians and use auto-fill to avoid repeated data entry. SMS notifications and automatic email delivery notify patients when reports are ready.',
  "heroTitle" = 'Manage pathology lab work from sample collection to report delivery.',
  "heroDescription" = 'Coordinate billing, samples, tests, patient information, fees, commissions, reports, and report-ready notifications.',
  "features" = '[{"title":"Patient and sample records","description":"Maintain patient information and track laboratory samples.","details":["Patient master data entry","Patient sample receipt","Patient history","Membership management"]},{"title":"Tests and report delivery","description":"Prepare diagnostic reports and manage their delivery.","details":["Pathology test and diagnostic report entry","Test report generation and printing","Report delivery management","SMS notification when reports are ready","Automatic email delivery"]},{"title":"Billing and collections","description":"Track patient billing and laboratory collections.","details":["Patient billing and bill printing","Fee collection and patient bill payment","Commission calculation and payment"]},{"title":"Operations and reporting","description":"Review laboratory activity, access, and financial information.","details":["Daily sample collection monitoring","User access monitoring","Total earnings and cash collection","Dashboard notifications and MIS reports"]}]'::JSONB,
  "benefits" = ARRAY['Track samples, tests, and reports through the laboratory workflow.','Manage patient billing, fees, and commission calculations.','Notify patients by SMS or email when reports are ready.','Review access, collection, earnings, and MIS information.']::TEXT[],
  "useCases" = ARRAY['Pathology laboratory operations','Diagnostic-centre management','Sample collection and report preparation','Patient billing and report delivery']::TEXT[],
  "idealFor" = ARRAY['Pathology laboratories','Diagnostic centres']::TEXT[],
  "highlights" = ARRAY['Sample receipt and collection monitoring','Test reports and patient records','SMS and email report notifications','Billing, fees, and commissions']::TEXT[],
  "integrations" = ARRAY[]::TEXT[],
  "keywords" = ARRAY['OMS Lab','pathology','diagnostic centre','sample collection','test reports','laboratory billing','patient records']::TEXT[],
  "seoTitle" = 'OMS Lab | Pathology and Diagnostic Centre Software',
  "seoDescription" = 'Manage pathology samples, tests, patient records, billing, commissions, and report delivery with SMS and email notifications.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'oms-lab';

UPDATE "Product"
SET
  "tagline" = 'IRD-certified billing, inventory, and financial accounts management',
  "shortDescription" = 'IRD-certified billing, inventory and financial accounts management for a single terminal or multiple outlets, with no edit or delete on sales invoices, audited activity logs, and copy-marking on reprinted invoices.',
  "description" = E'OMS POS is Windows-based billing, inventory management, and accounting software for a single computer or multiple terminals. The OMS Nepal version is certified by Nepal’s Inland Revenue Department for tax-invoice billing.\n\nSales invoices, POS bills, and sales returns cannot be edited or deleted, and users can cancel invoices instead. Related module activity is audited in the database. The first invoice print is the tax invoice, later prints are marked “Copy of original,” and a report shows how many times each invoice was printed. The product page also lists front-end backup and restore and application user IDs maintained in SQL Server.',
  "heroTitle" = 'Connect billing, inventory, and financial accounts at checkout.',
  "heroDescription" = 'Run OMS POS on one computer or multiple terminals, with tax-invoice billing, cancellation controls, and audited activity.',
  "features" = '[{"title":"Tax-invoice billing","description":"The OMS Nepal version is certified by Nepal’s Inland Revenue Department for tax-invoice billing.","details":["First invoice print is the tax invoice","Reprints are marked as copies of the original","Invoice reprint count report"]},{"title":"Billing and inventory","description":"Manage point-of-sale billing, inventory, and financial accounts in one system.","details":["Windows-based software","Single computer or multiple terminals"]},{"title":"Controlled invoice changes","description":"Preserve invoice records and use cancellation for transactions that need correction.","details":["Sales invoices, POS bills, and sales returns cannot be edited or deleted","Invoice cancellation"]},{"title":"Audit and backup","description":"Review transaction activity and manage application data.","details":["Database audit log report","Front-end backup and restore","Application user IDs maintained in SQL Server"]}]'::JSONB,
  "benefits" = ARRAY['Bring checkout billing, inventory, and financial accounts together.','Support one computer or multiple terminals.','Retain invoice history and audit related module activity.','Mark invoice reprints as copies of the original.']::TEXT[],
  "useCases" = ARRAY['Point-of-sale billing','Tax-invoice billing','Inventory and financial accounts','Multi-terminal checkout operations','Invoice cancellation and audit reporting']::TEXT[],
  "idealFor" = ARRAY['Retailers and shops','Businesses operating one or multiple terminals']::TEXT[],
  "highlights" = ARRAY['IRD-certified OMS Nepal tax invoicing','Invoice cancellation controls','Audited transaction activity','Copy-marked invoice reprints']::TEXT[],
  "integrations" = ARRAY[]::TEXT[],
  "keywords" = ARRAY['OMS POS','point of sale','billing','inventory','financial accounts','tax invoice','IRD','audit log','terminals']::TEXT[],
  "seoTitle" = 'OMS POS | Billing, Inventory and Financial Accounts',
  "seoDescription" = 'Manage OMS POS billing, inventory, financial accounts, tax invoices, audit logs, and reprints on one or multiple terminals.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'oms-pos';

UPDATE "Product"
SET
  "tagline" = 'Bring your shop online without managing inventory in two places',
  "shortDescription" = 'Bring your shop online in less than 30 minutes without spending extra time on website development or managing inventory at two locations.',
  "description" = 'The E-Commerce Solution product page describes bringing a shop online in less than 30 minutes, without spending extra time getting a website developed or managing inventory at two locations.',
  "heroTitle" = 'Bring your shop online without duplicating inventory work.',
  "heroDescription" = 'Set up an online shop without a separate website-development project or inventory management in two places.',
  "features" = '[{"title":"Online shop setup","description":"The product page describes bringing a shop online in less than 30 minutes.","details":["Bring a shop online","Avoid spending extra time getting a website developed"]},{"title":"Inventory in one place","description":"Avoid managing inventory at two locations.","details":["Reduce duplicate inventory management"]}]'::JSONB,
  "benefits" = ARRAY['Bring a shop online without first spending extra time on website development.','Avoid managing inventory at two locations.']::TEXT[],
  "useCases" = ARRAY['Bringing a shop online','Online selling without duplicate inventory management']::TEXT[],
  "idealFor" = ARRAY['Shops moving into online sales','Retail teams seeking a single inventory workflow']::TEXT[],
  "highlights" = ARRAY['Online shop setup','Inventory management in one place']::TEXT[],
  "integrations" = ARRAY[]::TEXT[],
  "keywords" = ARRAY['eCommerce','e-commerce','online shop','online store','inventory']::TEXT[],
  "seoTitle" = 'E-Commerce Solution | Bring Your Shop Online',
  "seoDescription" = 'Bring your shop online in less than 30 minutes and avoid managing inventory at two locations.',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'e-commerce-solution';
