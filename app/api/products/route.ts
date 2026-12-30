import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { productSchema } from "@/lib/validators";
import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";

export const GET = asyncHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const q = searchParams.get("q") || undefined;
  const featured = searchParams.get("featured") === "true";
  const limit = Number(searchParams.get("limit") || 0) || undefined;
  await connectDB();
  const filter: Record<string, unknown> = { active: true };
  if (featured) filter.featured = true;
  if (q) filter.name = { $regex: q, $options: "i" };
  if (category) {
    const cat = await Category.findOne({ slug: category }).lean();
    if (!cat) return successResponse({ products: [] }, "Products loaded");
    filter.category = cat._id;
  }
  let query = Product.find(filter).populate("category", "name slug").sort({ createdAt: -1 });
  if (limit) query = query.limit(limit);
  const products = await query.lean();
  return successResponse({
    products: products.map((p) => {
      const cat = p.category as unknown as { _id: unknown; name: string; slug: string } | null;
      return {
        _id: String(p._id),
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? undefined,
        image: p.image,
        stock: p.stock,
        featured: p.featured,
        category: cat ? { _id: String(cat._id), name: cat.name, slug: cat.slug } : null,
      };
    }),
  }, "Products loaded");
}, "Unable to load products");

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return errorResponse("Unauthorized", 401);
  }
  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("Invalid input", 400, zodErrors(parsed.error));
  }
  await connectDB();
  const cat = await Category.findById(parsed.data.category);
  if (!cat) return errorResponse("Category not found", 400);
  const exists = await Product.findOne({ slug: parsed.data.slug });
  if (exists) return errorResponse("Slug already exists", 409);
  const product = await Product.create(parsed.data);
  return successResponse({ product: { _id: String(product._id) } }, "Product created", 201);
}, "Unable to create product");
