import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const REVIEW_COLLECTION = "reviews" as const;

const ReviewSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1200 },
  },
  {
    timestamps: true,
    collection: REVIEW_COLLECTION,
  },
);

ReviewSchema.index({ product: 1, user: 1 }, { unique: true });

export type ReviewSchemaDoc = InferSchemaType<typeof ReviewSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ReviewModel: Model<ReviewSchemaDoc> =
  (mongoose.models.Review as Model<ReviewSchemaDoc>) ||
  mongoose.model<ReviewSchemaDoc>("Review", ReviewSchema);
