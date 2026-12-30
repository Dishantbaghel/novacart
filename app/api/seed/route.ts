import { connectDB } from "@/lib/db";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import bcrypt from "bcryptjs";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { BCRYPT_ROUNDS } from "@/lib/authSecurity";

const categories = [
  { name: "Electronics", slug: "electronics", description: "Gadgets and tech for everyday life." },
  { name: "Lifestyle", slug: "lifestyle", description: "Essentials that elevate your day." },
  { name: "Home & Living", slug: "home-living", description: "Comfort and character for your space." },
];

const products = [
  {
    name: "Aurora Wireless Headphones",
    slug: "aurora-wireless-headphones",
    description: "Immersive sound, all-day comfort, and a clean minimal design. Aurora headphones deliver rich audio with soft ear cushions and up to 30 hours of playtime — perfect for work, travel, and everything in between.",
    price: 2999,
    compareAtPrice: 4499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "electronics",
    stock: 24,
    featured: true,
  },
  {
    name: "Orbit Smart Watch",
    slug: "orbit-smart-watch",
    description: "Track your day with clarity. Orbit blends a crisp display, fitness tracking, and a refined silhouette that works from gym to meeting room.",
    price: 4999,
    compareAtPrice: 6499,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "electronics",
    stock: 18,
    featured: true,
  },
  {
    name: "Pulse Bluetooth Speaker",
    slug: "pulse-bluetooth-speaker",
    description: "Big sound in a compact form. Pulse brings warm, room-filling audio with a tactile finish and a battery that keeps the music going.",
    price: 1899,
    compareAtPrice: 2499,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "electronics",
    stock: 30,
    featured: false,
  },
  {
    name: "Everyday Canvas Backpack",
    slug: "everyday-canvas-backpack",
    description: "A dependable carry for daily life. Durable canvas, smart pockets, and a comfortable fit make this the bag you'll reach for every morning.",
    price: 1599,
    compareAtPrice: 2199,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "lifestyle",
    stock: 40,
    featured: true,
  },
  {
    name: "Luma Insulated Water Bottle",
    slug: "luma-insulated-water-bottle",
    description: "Stay refreshed wherever you go. Luma keeps drinks cold for 24 hours or hot for 12, with a matte finish that feels as good as it looks.",
    price: 899,
    compareAtPrice: 1299,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "lifestyle",
    stock: 50,
    featured: false,
  },
  {
    name: "Sole Comfort Sneakers",
    slug: "sole-comfort-sneakers",
    description: "Lightweight, breathable, and built for the everyday. Sole Comfort sneakers bring effortless style and cushioned support to every step.",
    price: 2499,
    compareAtPrice: 3499,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "lifestyle",
    stock: 22,
    featured: true,
  },
  {
    name: "Terra Ceramic Mug Set",
    slug: "terra-ceramic-mug-set",
    description: "Hand-finished ceramic mugs with a warm, earthy glaze. A set of two made for slow mornings and cozy evenings.",
    price: 799,
    compareAtPrice: 1099,
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "home-living",
    stock: 35,
    featured: false,
  },
  {
    name: "Calm Linen Cushion Cover",
    slug: "calm-linen-cushion-cover",
    description: "Soft linen texture in a warm neutral tone. An easy way to add comfort and quiet character to your living space.",
    price: 699,
    compareAtPrice: 999,
    image: "https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?q=80&w=1200&auto=format&fit=crop",
    categorySlug: "home-living",
    stock: 60,
    featured: false,
  },
];

export const GET = asyncHandler(async () => {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_SEED !== "true") {
    return errorResponse("Not found", 404);
  }
  await connectDB();

  const catMap = new Map<string, string>();
  for (const c of categories) {
    const doc = await Category.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, new: true, setDefaultsOnInsert: true });
    catMap.set(c.slug, String(doc._id));
  }

  let created = 0;
  for (const p of products) {
    const category = catMap.get(p.categorySlug);
    if (!category) continue;
    const payload = {
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      image: p.image,
      stock: p.stock,
      featured: p.featured,
      category,
      active: true,
    };
    const res = await Product.updateOne(
      { slug: p.slug },
      { $setOnInsert: payload },
      { upsert: true }
    );
    if (res.upsertedCount) created += 1;
  }

  const adminEmail = "admin@novacart.in";
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    await User.create({
      name: "NovaCart Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash("Admin@123", BCRYPT_ROUNDS),
      role: "admin",
    });
  }

  return successResponse({
    created,
    adminDemo: { email: adminEmail, password: "Admin@123" },
    note: "Change the admin password after first login in a real deployment.",
  }, `Seed complete. ${created} new products added.`);
}, "Seed failed");
