import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const USER_COLLECTION = "users" as const;

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: false },
    image: { type: String, required: false },
    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
      required: true,
    },
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Product" }],
  },
  {
    timestamps: true,
    collection: USER_COLLECTION,
  },
);

export type UserSchemaDoc = InferSchemaType<typeof UserSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const UserModel: Model<UserSchemaDoc> =
  (mongoose.models.User as Model<UserSchemaDoc>) ||
  mongoose.model<UserSchemaDoc>("User", UserSchema);
