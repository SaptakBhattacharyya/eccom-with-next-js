import { z } from "zod";

export const reviewSchema = z.object({
  rating: z
    .number({ error: "Rating must be between 1 and 5." })
    .int()
    .min(1, "Minimum rating is 1.")
    .max(5, "Maximum rating is 5."),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters.")
    .max(1200, "Review comment cannot exceed 1200 characters."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
