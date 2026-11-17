import { handler, success, readJson, badRequest, ApiError } from '@/lib/http.js';
import { authLimiter } from '@/lib/rateLimit.js';
import { signToken, publicUser, USER_ROLES } from '@/lib/auth.js';
import { User } from '@/models/User.js';

export const POST = handler(async (request) => {
  authLimiter(request);

  const { name, email, password } = await readJson(request);
  if (!name || !email || !password) {
    throw badRequest('Name, email, and password are required.');
  }
  if (String(password).length < 6) {
    throw badRequest('Password must be at least 6 characters long.');
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError('An account with this email address already exists.', 409);
  }

  // Self-serve signup always creates a business owner. Super admins are created
  // by an existing super admin or by the seed script.
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: USER_ROLES.BUSINESS_OWNER,
  });

  return success(
    { token: signToken(user), user: publicUser(user), businesses: [] },
    { status: 201 }
  );
});
