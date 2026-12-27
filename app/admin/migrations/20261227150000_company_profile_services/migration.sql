INSERT INTO "ServiceCategory" ("name", "slug", "description", "position", "updatedAt")
VALUES
  ('Creative services', 'creative-services', 'Design and media services listed in the GlobalTech company profile.', 70, CURRENT_TIMESTAMP),
  ('Learning and consultancy', 'learning-and-consultancy', 'Training, finance consultancy, and job-placement services listed in the GlobalTech company profile.', 80, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

UPDATE "Service"
SET "published" = FALSE, "featured" = FALSE, "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" IN (
  'managed-it-services',
  'software-development',
  'cybersecurity-solutions',
  'cloud-integration',
  'data-analytics',
  'custom-software'
);

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Web Hosting and Domain Registration', 'web-hosting-domain', c."id",
  'Register domains and host websites, email, and Linux or Windows VPS services.',
  'Domain, website, email, SSL, Linux VPS, and Windows VPS services.',
  'Server infrastructure illustration for web hosting and domain services.',
  E'The company profile lists domain registration, website hosting, email hosting, SSL certification, and Linux and Windows VPS hosting.',
  'Web hosting and domains for your online presence.',
  'Explore the hosting and domain services listed in the GlobalTech company profile.',
  '/images/services/managed-it.webp', 'Server infrastructure illustration for web hosting and domain services.',
  '/services/web-hosting-domain',
  ARRAY['Domain registration','Website hosting','Email hosting','SSL','Linux VPS','Windows VPS']::TEXT[],
  ARRAY['Domain registration','Website hosting','Email hosting','SSL certification','Linux VPS hosting','Windows VPS hosting']::TEXT[],
  ARRAY['Choose from the hosting and domain services listed in the company profile.']::TEXT[],
  ARRAY['Domain registration','Website and email hosting','Linux or Windows VPS hosting']::TEXT[],
  ARRAY['Organisations setting up or hosting websites and email']::TEXT[],
  ARRAY['Domain registration','Website and email hosting','Linux and Windows VPS']::TEXT[],
  'Web Hosting and Domain Registration | GlobalTech',
  'Domain registration, website and email hosting, SSL, and Linux or Windows VPS services from GlobalTech.',
  TRUE, TRUE, 10, 'managed-it', FALSE, 'cloud', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'cloud-services'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Web Solutions', 'web-solutions', c."id",
  'Develop portals, web applications, content-management systems, API integrations, and eCommerce solutions.',
  'Portals, web applications, content-management systems, APIs, and eCommerce.',
  'Web application and software illustration.',
  'The company profile lists portal development, web application development, content-management systems, API integration, and eCommerce under Web Solutions.',
  'Web solutions for your organisation.',
  'Explore the web-development services listed in the GlobalTech company profile.',
  '/images/services/software-development.webp', 'Web application and software illustration.',
  '/services/web-solutions',
  ARRAY['Portals','Web applications','CMS','API integration','eCommerce']::TEXT[],
  ARRAY['Portal development','Web application development','Content-management systems','API integration','eCommerce']::TEXT[],
  ARRAY['Bring the web solutions listed in the profile into one service engagement.']::TEXT[],
  ARRAY['Portal development','Web application development','Content-management systems','API integration']::TEXT[],
  ARRAY['Organisations seeking website and web-application services']::TEXT[],
  ARRAY['Portals and web applications','Content-management systems','API and eCommerce integration']::TEXT[],
  'Web Solutions | GlobalTech',
  'Portal and web-application development, content-management systems, API integration, and eCommerce services.',
  TRUE, TRUE, 20, 'software-development', TRUE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'digital-products'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Mobile Application Development', 'mobile-application-development', c."id",
  'Build mobile applications for GPS tracking, sales ordering, graphical reports, smart orders, and order management.',
  'Mobile applications for tracking, sales orders, reports, and order management.',
  'Mobile application illustration from the GlobalTech company profile.',
  'The company profile lists GPS tracking, sales ordering, graphical reports, Smart Order, and Order Management under Mobile Application Development.',
  'Mobile applications for your business workflows.',
  'Explore the mobile-application services named in the GlobalTech company profile.',
  '/images/services/custom-software.webp', 'Mobile application and connected technology illustration.',
  '/services/mobile-application-development',
  ARRAY['GPS tracking','Sales ordering','Graphical reports','Smart Order','Order Management']::TEXT[],
  ARRAY['GPS tracking','Sales ordering','Graphical reporting','Smart Order','Order Management']::TEXT[],
  ARRAY['Plan mobile applications around the workflows listed in the company profile.']::TEXT[],
  ARRAY['GPS tracking','Sales order entry','Mobile graphical reporting','Order management']::TEXT[],
  ARRAY['Organisations planning mobile business applications']::TEXT[],
  ARRAY['GPS tracking','Sales ordering','Graphical reports','Order management']::TEXT[],
  'Mobile Application Development | GlobalTech',
  'Mobile application development for GPS tracking, sales ordering, graphical reports, and order management.',
  TRUE, TRUE, 30, 'software-development', FALSE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'digital-products'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Cloud Services', 'cloud-services', c."id",
  'Cloud services listed in the company profile include SaaS, DaaS, NaaS, IaaS, CaaS, and DRaaS, with OpenStack and VMware named in its cloud overview.',
  'Cloud infrastructure and service models named in the company profile.',
  'Cloud computing infrastructure illustration.',
  E'The company profile describes a cloud offering built around OpenStack and VMware and lists Software as a Service, Desktop as a Service, Network as a Service, Infrastructure as a Service, Communications as a Service, and Disaster Recovery as a Service. It presents cloud benefits including flexibility, scalability, availability, security, and disaster recovery.',
  'Cloud services for changing business needs.',
  'Review the cloud service models and benefits listed in the GlobalTech company profile.',
  '/images/services/cloud-integration.webp', 'Cloud computing infrastructure illustration.',
  '/services/cloud-services',
  ARRAY['SaaS','DaaS','NaaS','IaaS','CaaS','DRaaS']::TEXT[],
  ARRAY['Software as a Service','Desktop as a Service','Network as a Service','Infrastructure as a Service','Communications as a Service','Disaster Recovery as a Service']::TEXT[],
  ARRAY['Scale services as needs change.','Plan for availability and disaster recovery.']::TEXT[],
  ARRAY['Cloud infrastructure','Hosted software and desktops','Network and communications services','Disaster recovery services']::TEXT[],
  ARRAY['Organisations exploring cloud infrastructure and hosted services']::TEXT[],
  ARRAY['OpenStack and VMware named in the profile','SaaS, DaaS, NaaS, IaaS, CaaS, and DRaaS']::TEXT[],
  'Cloud Services | GlobalTech',
  'Explore the SaaS, DaaS, NaaS, IaaS, CaaS, and DRaaS service models listed in the GlobalTech company profile.',
  TRUE, TRUE, 40, 'cloud', FALSE, 'cloud', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'cloud-services'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Graphics Design and Animation', 'graphics-design-animation', c."id",
  'Create motion graphics, 2D and 3D animation, visual effects, posters, and print designs.',
  'Motion graphics, animation, visual effects, posters, and print designs.',
  'Graphic design illustration from the GlobalTech company profile.',
  'The company profile lists motion graphics, 2D animation, 3D animation, visual effects, and poster and print design under Graphics Design and Animation.',
  'Graphic design and animation services.',
  'Explore the design and animation services listed in the GlobalTech company profile.',
  '/images/services/services-ecosystem.webp', 'Graphic design and creative services illustration.',
  '/services/graphics-design-animation',
  ARRAY['Motion graphics','2D animation','3D animation','VFX','Print design']::TEXT[],
  ARRAY['Motion graphics','2D animation','3D animation','Visual effects','Poster and print design']::TEXT[],
  ARRAY['Choose from the creative services listed in the company profile.']::TEXT[],
  ARRAY['Motion graphics','Animation','Visual effects','Poster and print design']::TEXT[],
  ARRAY['Organisations seeking graphic design and animation services']::TEXT[],
  ARRAY['Motion graphics','2D and 3D animation','Visual effects','Poster and print designs']::TEXT[],
  'Graphics Design and Animation | GlobalTech',
  'Motion graphics, 2D and 3D animation, visual effects, and poster and print design services.',
  TRUE, FALSE, 50, 'default', FALSE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'creative-services'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Corporate Design', 'corporate-design', c."id",
  'Develop animated company profiles, corporate infographics, merchandise and brand designs, commercial photography, and television commercials.',
  'Company profiles, infographics, merchandise, photography, and TV commercials.',
  'Corporate design and brand illustration from the GlobalTech company profile.',
  'The company profile lists animated company profiles, print and animated corporate infographics, corporate and brand merchandise designs, commercial photography of products, architecture, events and people, and television commercials.',
  'Corporate design and brand services.',
  'Explore the corporate design services named in the GlobalTech company profile.',
  '/images/services/services-ecosystem.webp', 'Corporate design and brand services illustration.',
  '/services/corporate-design',
  ARRAY['Company profiles','Infographics','Merchandise','Photography','TVCs']::TEXT[],
  ARRAY['Animated company profiles','Print and animated corporate infographics','Corporate and brand merchandise designs','Commercial product, architecture, event, and people photography','Television commercials']::TEXT[],
  ARRAY['Bring the corporate design services listed in the profile into one engagement.']::TEXT[],
  ARRAY['Company profile design','Corporate infographics','Brand and merchandise design','Commercial photography','Television commercials']::TEXT[],
  ARRAY['Organisations seeking corporate identity and design services']::TEXT[],
  ARRAY['Animated profiles and infographics','Corporate and brand merchandise','Commercial photography and TVCs']::TEXT[],
  'Corporate Design Services | GlobalTech',
  'Company profiles, infographics, brand merchandise, commercial photography, and television commercial services.',
  TRUE, FALSE, 60, 'default', FALSE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'creative-services'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Mass Media Production', 'mass-media-production', c."id",
  'Produce video, documentaries, and photography.',
  'Video, documentary, and photography services.',
  'Media production illustration from the GlobalTech company profile.',
  'The company profile lists video and documentary production and photography under Mass Media Production.',
  'Mass media production services.',
  'Explore the media production services listed in the GlobalTech company profile.',
  '/images/services/services-ecosystem.webp', 'Media production and creative services illustration.',
  '/services/mass-media-production',
  ARRAY['Video','Documentary','Photography']::TEXT[],
  ARRAY['Video production','Documentary production','Photography']::TEXT[],
  ARRAY['Choose from the media production services listed in the company profile.']::TEXT[],
  ARRAY['Video production','Documentary production','Photography']::TEXT[],
  ARRAY['Organisations seeking video, documentary, or photography services']::TEXT[],
  ARRAY['Video and documentary production','Photography']::TEXT[],
  'Mass Media Production | GlobalTech',
  'Video and documentary production and photography services from GlobalTech.',
  TRUE, FALSE, 70, 'default', FALSE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'creative-services'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Professional Accounting Training', 'professional-accounting-training', c."id",
  'Professional accounting training is listed among GlobalTech services in the company profile.',
  'Professional accounting training from GlobalTech.',
  'GlobalTech training and business services illustration.',
  'The company profile lists Professional Accounting Training as a GlobalTech service. It does not provide a course catalogue or schedule.',
  'Professional accounting training.',
  'Contact GlobalTech to discuss the accounting training listed in the company profile.',
  '/images/services/data-analytics.webp', 'Business reporting illustration used for accounting training.',
  '/services/professional-accounting-training',
  ARRAY['Accounting training']::TEXT[],
  ARRAY['Professional accounting training']::TEXT[],
  ARRAY[]::TEXT[],
  ARRAY['Professional accounting training']::TEXT[],
  ARRAY['Learners and organisations seeking accounting training']::TEXT[],
  ARRAY['Professional accounting training']::TEXT[],
  'Professional Accounting Training | GlobalTech',
  'Professional accounting training is listed among GlobalTech services. Contact GlobalTech for course details.',
  TRUE, TRUE, 80, 'data-analytics', FALSE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'learning-and-consultancy'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Finance and Accounting Consultancy', 'finance-accounting-consultancy', c."id",
  'Finance and accounting consultancy covering discovery, research and analysis, solution delivery, and evaluation and follow-up.',
  'Finance and accounting consultancy from discovery through follow-up.',
  'Finance and accounting consultancy illustration.',
  E'The company profile outlines a finance and accounting consultancy process: discovery, research and analysis, solution delivery, and evaluation and follow-up.',
  'Finance and accounting consultancy.',
  'Discuss a finance or accounting engagement with GlobalTech.',
  '/images/services/data-analytics.webp', 'Business information illustration for finance and accounting consultancy.',
  '/services/finance-accounting-consultancy',
  ARRAY['Discovery','Research and analysis','Solution delivery','Evaluation']::TEXT[],
  ARRAY['Discovery','Research and analysis','Solution delivery','Evaluation and follow-up']::TEXT[],
  ARRAY['Follow the consultancy stages described in the company profile.']::TEXT[],
  ARRAY['Finance consultancy','Accounting consultancy']::TEXT[],
  ARRAY['Businesses seeking finance or accounting consultancy']::TEXT[],
  ARRAY['Discovery and analysis','Solution delivery','Evaluation and follow-up']::TEXT[],
  'Finance and Accounting Consultancy | GlobalTech',
  'Finance and accounting consultancy covering discovery, analysis, solution delivery, and follow-up.',
  TRUE, TRUE, 90, 'custom-software', TRUE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'learning-and-consultancy'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Job Placement', 'job-placement', c."id",
  'The company profile describes a placement process covering application, selection, decision, and training.',
  'Job placement support with application, selection, decision, and training stages.',
  'Career and training services illustration.',
  'The company profile lists application, selection, decision, and training as stages in its job-placement service. It does not state a job guarantee.',
  'Job placement support.',
  'Contact GlobalTech for current job-placement programme details.',
  '/images/services/services-ecosystem.webp', 'Career and training services illustration.',
  '/services/job-placement',
  ARRAY['Application','Selection','Decision','Training']::TEXT[],
  ARRAY['Application','Selection','Decision','Training']::TEXT[],
  ARRAY[]::TEXT[],
  ARRAY['Job-placement support','Training']::TEXT[],
  ARRAY['Applicants exploring the placement service described in the profile']::TEXT[],
  ARRAY['Application and selection stages','Training']::TEXT[],
  'Job Placement | GlobalTech',
  'Job-placement service stages listed in the GlobalTech company profile. Contact GlobalTech for current details.',
  TRUE, FALSE, 100, 'default', FALSE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'learning-and-consultancy'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Service" (
  "title", "slug", "categoryId", "description", "homeDescription", "homeImageAlt",
  "fullDescription", "heroHeading", "heroDescription", "image", "imageAlt", "href",
  "chips", "features", "benefits", "useCases", "idealFor", "highlights", "seoTitle",
  "seoDescription", "published", "featured", "position", "homeIcon", "homeCardWide", "navIcon", "updatedAt"
)
SELECT
  'Professional IT Training', 'professional-it-training', c."id",
  'Professional IT training with career counselling, internship, and job-placement support as listed in the company profile.',
  'IT training, career counselling, and internship support.',
  'GlobalTech IT training and career services illustration.',
  'The company profile lists professional IT training, career counselling, internship, and job placement. It does not provide a course catalogue or guarantee employment.',
  'Professional IT training and career support.',
  'Contact GlobalTech to discuss the IT training and career services listed in the company profile.',
  '/images/services/services-ecosystem.webp', 'IT training and career services illustration.',
  '/services/professional-it-training',
  ARRAY['IT training','Career counselling','Internship','Job placement']::TEXT[],
  ARRAY['Professional IT training','Career counselling','Internship','Job-placement support']::TEXT[],
  ARRAY['Discuss training and career support options with GlobalTech.']::TEXT[],
  ARRAY['Professional IT training','Career counselling','Internship','Job-placement support']::TEXT[],
  ARRAY['Learners and organisations seeking IT training']::TEXT[],
  ARRAY['Training and career counselling','Internship and placement support']::TEXT[],
  'Professional IT Training | GlobalTech',
  'Professional IT training, career counselling, internship, and job-placement support listed by GlobalTech.',
  TRUE, FALSE, 110, 'default', FALSE, 'service', CURRENT_TIMESTAMP
FROM "ServiceCategory" c WHERE c."slug" = 'learning-and-consultancy'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "ServiceImage" ("serviceId", "url", "alt", "position", "updatedAt")
SELECT s."id", s."image", s."imageAlt", 0, CURRENT_TIMESTAMP
FROM "Service" s
WHERE s."slug" IN (
  'web-hosting-domain',
  'web-solutions',
  'mobile-application-development',
  'cloud-services',
  'graphics-design-animation',
  'corporate-design',
  'mass-media-production',
  'professional-accounting-training',
  'finance-accounting-consultancy',
  'job-placement',
  'professional-it-training'
)
AND NOT EXISTS (
  SELECT 1 FROM "ServiceImage" existing WHERE existing."serviceId" = s."id"
);
