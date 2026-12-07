import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const REVENUE_COLLECTION = "revenue_entries" as const;

const RevenueEntrySchema = new Schema(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: { type: Number, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: REVENUE_COLLECTION,
  },
);

RevenueEntrySchema.index({ createdAt: -1 });

export type RevenueEntrySchemaDoc = InferSchemaType<typeof RevenueEntrySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const RevenueEntryModel: Model<RevenueEntrySchemaDoc> =
  (mongoose.models.RevenueEntry as Model<RevenueEntrySchemaDoc>) ||
  mongoose.model<RevenueEntrySchemaDoc>("RevenueEntry", RevenueEntrySchema);
