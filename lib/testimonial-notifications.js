/**
 * @param {{ id: number, clientName: string, company?: string | null, quote: string, email?: string, emailNotificationsEnabled: boolean, adminRecipient?: string }} input
 * @param {{ sendAdmin: (to: string, subject: string, message: string) => Promise<string>, sendCustomer: (to: string, name: string, id: number) => Promise<string>, logger?: Pick<Console, "warn" | "error"> }} dependencies
 */
export async function notifySavedTestimonial(input, { sendAdmin, sendCustomer, logger = console } = {}) {
  if (input.emailNotificationsEnabled) {
    if (!input.adminRecipient) {
      logger.warn("Testimonial admin notification was not sent because no recipient is configured.", { testimonialId: input.id });
    } else {
      try {
        const delivery = await sendAdmin(
          input.adminRecipient,
          "New testimonial awaiting review | GlobalTech",
          `A new testimonial was submitted by ${input.clientName}${input.company ? ` (${input.company})` : ""}.\n\n${input.quote}\n\nReview it in the GlobalTech admin dashboard.`,
        );
        if (delivery !== "sent") logger.warn("Testimonial admin notification delivery failed.", { testimonialId: input.id, delivery });
      } catch {
        logger.error("Testimonial admin notification delivery failed.", { testimonialId: input.id });
      }
    }
  }
  if (input.email) {
    try {
      const delivery = await sendCustomer(input.email, input.clientName, input.id);
      if (delivery !== "sent") logger.warn("Testimonial customer acknowledgement delivery failed.", { testimonialId: input.id, delivery });
    } catch {
      logger.error("Testimonial customer acknowledgement delivery failed.", { testimonialId: input.id });
    }
  }
}
