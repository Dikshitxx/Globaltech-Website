WITH revised ("slug", "description", "fullDescription", "heroDescription", "benefits") AS (
  VALUES
    (
      'web-hosting-domain',
      'Register domains and host websites, email, and Linux or Windows VPS services.',
      'Register domains and host websites and email. Service options include SSL certification and Linux or Windows VPS hosting.',
      'Domain registration, website and email hosting, SSL certificates, and Linux or Windows VPS hosting.',
      ARRAY['Domain registration', 'Website hosting', 'Email hosting', 'SSL certification', 'Linux or Windows VPS']::TEXT[]
    ),
    (
      'web-solutions',
      'Develop portals, web applications, content-management systems, API integrations, and eCommerce solutions.',
      'Develop web portals and applications, content-management systems, API integrations, and eCommerce solutions.',
      'Web portals, applications, content management, API integration, and eCommerce.',
      ARRAY['Portal development', 'Web applications', 'Content-management systems', 'API integration', 'eCommerce']::TEXT[]
    ),
    (
      'mobile-application-development',
      'Build mobile applications for GPS tracking, sales ordering, graphical reports, smart orders, and order management.',
      'Develop mobile applications for GPS tracking and sales ordering, with graphical reports, Smart Order, and Order Management.',
      'Mobile applications for GPS tracking, sales ordering, graphical reports, and order management.',
      ARRAY['GPS tracking', 'Sales ordering', 'Graphical reports', 'Smart Order', 'Order Management']::TEXT[]
    ),
    (
      'cloud-services',
      'Cloud services span SaaS, DaaS, NaaS, IaaS, CaaS, and DRaaS, with OpenStack and VMware in the infrastructure overview.',
      'Cloud service models cover software, desktops, networks, infrastructure, communications, and disaster recovery. The infrastructure overview names OpenStack and VMware and describes flexibility, scalability, availability, and security.',
      'Cloud infrastructure and service models for software, desktops, networks, communications, and disaster recovery.',
      ARRAY['Flexibility', 'Scalability', 'Availability', 'Security', 'Disaster recovery']::TEXT[]
    ),
    (
      'graphics-design-animation',
      'Create motion graphics, 2D and 3D animation, visual effects, posters, and print designs.',
      'Create motion graphics, 2D and 3D animation, visual effects, posters, and print designs.',
      'Motion graphics, 2D and 3D animation, visual effects, posters, and print design.',
      ARRAY['Motion graphics', '2D and 3D animation', 'Visual effects', 'Poster and print design']::TEXT[]
    ),
    (
      'corporate-design',
      'Develop animated company profiles, corporate infographics, merchandise and brand designs, commercial photography, and television commercials.',
      'Create animated company profiles, print and animated corporate infographics, corporate and brand merchandise designs, commercial photography, and television commercials.',
      'Animated company profiles, corporate infographics, brand merchandise, commercial photography, and television commercials.',
      ARRAY['Animated company profiles', 'Corporate infographics', 'Merchandise and brand design', 'Commercial photography', 'Television commercials']::TEXT[]
    ),
    (
      'mass-media-production',
      'Produce video, documentaries, and photography.',
      'Produce videos and documentaries, and provide photography services.',
      'Video production, documentaries, and photography.',
      ARRAY['Video production', 'Documentary production', 'Photography']::TEXT[]
    ),
    (
      'professional-accounting-training',
      'Professional accounting training from GlobalTech.',
      'GlobalTech provides professional accounting training.',
      'Professional accounting training from GlobalTech.',
      ARRAY[]::TEXT[]
    ),
    (
      'finance-accounting-consultancy',
      'Finance and accounting consultancy covering discovery, research and analysis, solution delivery, and evaluation and follow-up.',
      'Finance and accounting consultancy covers discovery, research and analysis, solution delivery, and evaluation and follow-up.',
      'Discuss a finance or accounting engagement with GlobalTech.',
      ARRAY['Discovery', 'Research and analysis', 'Solution delivery', 'Evaluation and follow-up']::TEXT[]
    ),
    (
      'job-placement',
      'Job placement support covering application, selection, decision, and training stages.',
      'The job placement process covers application, selection, decision, and training.',
      'Job placement support includes application, selection, decision, and training stages.',
      ARRAY[]::TEXT[]
    ),
    (
      'professional-it-training',
      'Professional IT training, career counselling, internship, and job-placement support.',
      'GlobalTech provides professional IT training, career counselling, internship, and job-placement support.',
      'Professional IT training with career counselling, internship, and job-placement support.',
      ARRAY['IT training', 'Career counselling', 'Internship', 'Job placement']::TEXT[]
    )
)
UPDATE "Service" AS service
SET "description" = revised."description",
    "fullDescription" = revised."fullDescription",
    "heroDescription" = revised."heroDescription",
    "benefits" = revised."benefits",
    "updatedAt" = CURRENT_TIMESTAMP
FROM revised
WHERE service."slug" = revised."slug";
