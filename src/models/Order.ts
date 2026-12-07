import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const ORDER_COLLECTION = "orders" as const;

const ORDER_STATUS_ENUM = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    variant: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const ShippingAddressSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const StatusHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUS_ENUM,
      required: true,
    },
    changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["USER", "ADMIN"], required: true },
    note: { type: String, default: "" },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: { type: [OrderItemSchema], required: true },
    shippingAddress: { type: ShippingAddressSchema, required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", uppercase: true },
    paymentMethod: { type: String, enum: ["COD"], default: "COD", required: true },
    status: {
      type: String,
      enum: ORDER_STATUS_ENUM,
      default: "PENDING",
      required: true,
      index: true,
    },
    statusHistory: { type: [StatusHistorySchema], default: [] },
    deliveredAt: { type: Date, required: false },
  },
  {
    timestamps: true,
    collection: ORDER_COLLECTION,
  },
);

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

export type OrderSchemaDoc = InferSchemaType<typeof OrderSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const OrderModel: Model<OrderSchemaDoc> =
  (mongoose.models.Order as Model<OrderSchemaDoc>) ||
  mongoose.model<OrderSchemaDoc>("Order", OrderSchema);
