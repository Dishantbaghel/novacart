import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const cartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    stock: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const cartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true }
);

export type CartDoc = InferSchemaType<typeof cartSchema> & { _id: mongoose.Types.ObjectId };

export const Cart: Model<CartDoc> =
  (mongoose.models.Cart as Model<CartDoc>) || mongoose.model<CartDoc>("Cart", cartSchema);
