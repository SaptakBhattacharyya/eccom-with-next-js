import { z } from "zod";

export const productVariantGroupSchema = z.object({
  label: z.string().trim().min(1, "Variant label is required.").max(40),
  options: z
    .array(z.string().trim().min(1))
    .min(1, "At least one option is required."),
});

export const productFormSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, "SKU must be at least 2 characters.")
    .max(40, "SKU cannot exceed 40 characters."),
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(120, "Product name cannot exceed 120 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000, "Description cannot exceed 2000 characters."),
  price: z
    .number({ error: "Price must be a valid number." })
    .min(0.01, "Price must be greater than zero.")
    .max(100000, "Price is too high."),
  stock: z
    .number({ error: "Stock must be a valid integer." })
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative."),
  category: z
    .string()
    .trim()
    .min(2, "Category is required.")
    .max(50, "Category cannot exceed 50 characters."),
  subCategory: z
    .string()
    .trim()
    .min(2, "Subcategory is required.")
    .max(50, "Subcategory cannot exceed 50 characters."),
  brand: z
    .string()
    .trim()
    .min(1, "Brand is required.")
    .max(60, "Brand cannot exceed 60 characters."),
  image: z
    .string()
    .trim()
    .min(1, "Primary image path or URL is required."),
  additionalImages: z.string().trim().optional(),
  variantsText: z.string().trim().optional(),
  featured: z.boolean(),
  isActive: z.boolean(),
});

export const productUpdateSchema = productFormSchema.partial();

export type ProductFormInput = z.infer<typeof productFormSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;

export function parseProductImages(
  primaryImage: string,
  additionalImages?: string,
): string[] {
  const extra = (additionalImages ?? "")
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return Array.from(new Set([primaryImage.trim(), ...extra].filter(Boolean)));
}

export function parseVariantsText(
  variantsText?: string,
): Array<{ label: string; options: string[] }> {
  if (!variantsText?.trim()) return [];
  const groups: Array<{ label: string; options: string[] }> = [];
  for (const line of variantsText.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx <= 0) continue;
    const label = trimmed.slice(0, colonIdx).trim();
    const options = trimmed
      .slice(colonIdx + 1)
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    if (label && options.length > 0) {
      groups.push({ label, options });
    }
  }
  return groups;
}
