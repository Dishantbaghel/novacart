import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validators";
import { createSession, getRequestMeta } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";
import { enforceRateLimit } from "@/lib/rateLimit";
import { readJsonBody } from "@/lib/request";
import { AUTH_RATE_LIMITS, BCRYPT_ROUNDS } from "@/lib/authSecurity";
import { getAuthSecret } from "@/lib/authConfig";

export const POST = asyncHandler(async (request: Request) => {
  getAuthSecret();
  const limited = await enforceRateLimit(request, "auth:register", AUTH_RATE_LIMITS.register);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return errorResponse("Invalid request body", 400);
  const parsed = registerSchema.safeParse(body.data);
  if (!parsed.success) {
    return errorResponse("Invalid input", 400, zodErrors(parsed.error));
  }
  const { name, email, password } = parsed.data;
  await connectDB();

  if (await User.exists({ email })) {
    return errorResponse("Email is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  let user;
  try {
    user = await User.create({ name, email, passwordHash, role: "customer" });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return errorResponse("Email is already registered", 409);
    }
    throw error;
  }

  await createSession(String(user._id), await getRequestMeta());
  return successResponse({
    user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
  }, "Registration successful", 201);
}, "Unable to register");
