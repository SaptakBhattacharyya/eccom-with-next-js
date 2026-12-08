import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const PRODUCT_COLLECTION = "products" as const;

const VariantGroupSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    options: { type: [String], default: [] },
  },
  { _id: false },
);

const ProductSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", uppercase: true },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    subCategory: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    brand: { type: String, required: true, trim: true, index: true },
    images: { type: [String], required: true, default: [] },
    variants: { type: [VariantGroupSchema], default: [] },
    stock: { type: Number, required: true, min: 0, default: 0 },
    featured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
    collection: PRODUCT_COLLECTION,
  },
);

ProductSchema.index({ category: 1, subCategory: 1, isActive: 1 });
ProductSchema.index({ name: "text", description: "text", brand: "text" });

export type ProductSchemaDoc = InferSchemaType<typeof ProductSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ProductModel: Model<ProductSchemaDoc> =
  (mongoose.models.Product as Model<ProductSchemaDoc>) ||
  mongoose.model<ProductSchemaDoc>("Product", ProductSchema);
