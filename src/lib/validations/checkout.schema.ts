import { z } from "zod";

export const checkoutAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name cannot exceed 80 characters."),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Enter a valid phone number (7–20 digits)."),
  addressLine: z
    .string()
    .trim()
    .min(5, "Address line must be at least 5 characters.")
    .max(200, "Address line cannot exceed 200 characters."),
  city: z
    .string()
    .trim()
    .min(2, "City is required.")
    .max(60, "City cannot exceed 60 characters."),
  state: z
    .string()
    .trim()
    .min(2, "State / Province is required.")
    .max(60, "State cannot exceed 60 characters."),
  pincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\s-]{4,12}$/, "Enter a valid postal / pincode."),
});

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;
