import { z } from "zod";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const registerSchema = z.object({
  name: z.string().min(2).max(80).trim(),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters")
    .refine((v) => new TextEncoder().encode(v).length <= 72, "Password must be at most 72 bytes")
    .regex(/[A-Za-z]/, "Password must include a letter")
    .regex(/[0-9]/, "Password must include a number"),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(200),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(60).trim(),
  slug: z.string().min(2).max(80).toLowerCase().trim().regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, hyphens"),
  description: z.string().max(200).optional().default(""),
});

export const productSchema = z.object({
  name: z.string().min(2).max(120).trim(),
  slug: z.string().min(2).max(140).toLowerCase().trim().regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, hyphens"),
  description: z.string().min(10).max(2000).trim(),
  price: z.coerce.number().min(0),
  compareAtPrice: z.coerce.number().min(0).optional(),
  image: z.string().url(),
  category: z.string().min(1),
  stock: z.coerce.number().int().min(0),
  featured: z.coerce.boolean().optional().default(false),
  active: z.coerce.boolean().optional().default(true),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid product ID");

export const cartAddSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export const cartQuantitySchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export const cartRemoveSchema = z.object({
  productId: objectIdSchema,
});

export const cartSyncSchema = z.object({
  items: z
    .array(
      z.object({
        productId: objectIdSchema,
        quantity: z.coerce.number().int().min(1).max(20),
      })
    )
    .max(50)
    .default([]),
});

export const addressSchema = z.object({
  fullName: z.string().min(2).max(80).trim(),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  line1: z.string().min(4).max(120).trim(),
  line2: z.string().max(120).trim().optional().default(""),
  city: z.string().min(2).max(60).trim(),
  state: z.string().min(2).max(60).trim(),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
});

export const checkoutSchema = z.object({
  items: z.array(cartItemSchema).min(1, "Cart is empty"),
  shippingAddress: addressSchema,
  paymentMethod: z.enum(["cod", "demo"]).default("cod"),
  note: z.string().max(300).optional().default(""),
});
