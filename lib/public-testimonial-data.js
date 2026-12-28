export function clientSubmittedTestimonialData(input, consentAt = new Date()) {
  return {
    quote: input.quote,
    clientName: input.clientName,
    email: input.email || null,
    consentAt,
    position: input.position || null,
    company: input.company || null,
    companyLogo: input.companyLogo || null,
    avatarUrl: input.avatarUrl || null,
    originTag: input.originTag || null,
    source: "CLIENT_SUBMITTED",
    status: "PENDING",
    active: false,
    featured: false,
    sample: false,
    reviewedAt: null,
    version: 0,
  };
}
