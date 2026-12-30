import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/validators";
import { createSession, getRequestMeta } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";
import { enforceRateLimit } from "@/lib/rateLimit";
import { readJsonBody } from "@/lib/request";
import { AUTH_RATE_LIMITS, DUMMY_PASSWORD_HASH } from "@/lib/authSecurity";
import { getAuthSecret } from "@/lib/authConfig";

export const POST = asyncHandler(async (request: Request) => {
  getAuthSecret();
  const body = await readJsonBody(request);
  if (!body.ok) return errorResponse("Invalid request body", 400);
  const parsed = loginSchema.safeParse(body.data);
  if (!parsed.success) {
    return errorResponse("Invalid email or password", 400, zodErrors(parsed.error));
  }
  const { email, password } = parsed.data;

  const limited = await enforceRateLimit(request, "auth:login", {
    ...AUTH_RATE_LIMITS.login,
    subject: email,
  });
  if (limited) return limited;

  await connectDB();
  const user = await User.findOne({ email }).lean();
  const matches = await bcrypt.compare(password, user?.passwordHash || DUMMY_PASSWORD_HASH);
  if (!user || !matches || (user.role !== "customer" && user.role !== "admin")) {
    return errorResponse("Invalid email or password", 401);
  }

  await createSession(String(user._id), await getRequestMeta());
  return successResponse({
    user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
  }, "Login successful");
}, "Unable to login");
