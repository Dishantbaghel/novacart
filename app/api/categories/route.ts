import { connectDB } from "@/lib/db";
import { Category } from "@/models/Category";
import { categorySchema } from "@/lib/validators";
import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";

export const GET = asyncHandler(async () => {
  await connectDB();
  const categories = await Category.find().sort({ name: 1 }).lean();
  return successResponse({
    categories: categories.map((c) => ({
      _id: String(c._id),
      name: c.name,
      slug: c.slug,
      description: c.description || "",
    })),
  }, "Categories loaded");
}, "Unable to load categories");

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return errorResponse("Unauthorized", 401);
  }
  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("Invalid input", 400, zodErrors(parsed.error));
  }
  await connectDB();
  const exists = await Category.findOne({ slug: parsed.data.slug });
  if (exists) return errorResponse("Slug already exists", 409);
  const category = await Category.create(parsed.data);
  return successResponse({ category: { _id: String(category._id), ...parsed.data } }, "Category created", 201);
}, "Unable to create category");
