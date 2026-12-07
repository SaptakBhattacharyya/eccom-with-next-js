import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const CART_COLLECTION = "carts" as const;

const CartItemSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variant: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const CartSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: { type: [CartItemSchema], default: [] },
  },
  {
    timestamps: true,
    collection: CART_COLLECTION,
  },
);

export type CartSchemaDoc = InferSchemaType<typeof CartSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CartModel: Model<CartSchemaDoc> =
  (mongoose.models.Cart as Model<CartSchemaDoc>) ||
  mongoose.model<CartSchemaDoc>("Cart", CartSchema);
