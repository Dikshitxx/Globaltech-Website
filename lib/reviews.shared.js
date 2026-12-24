import { z } from "zod";

export const REVIEW_STATUS_LABEL = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const adminReviewEditSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120),
  body: z.string().trim().min(1, "Enter review text.").max(2000),
  images: z.array(z.string().trim().min(1).max(512)).max(12),
});
