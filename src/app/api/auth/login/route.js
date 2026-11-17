import { handler, success, readJson, badRequest, unauthorized, ApiError } from '@/lib/http.js';
import { authLimiter } from '@/lib/rateLimit.js';
import { signToken, publicUser, USER_ROLES } from '@/lib/auth.js';
import { User } from '@/models/User.js';
import { Business } from '@/models/Business.js';

export const POST = handler(async (request) => {
  authLimiter(request);

  const { email, password } = await readJson(request);
  if (!email || !password) throw badRequest('Please provide both email and password.');

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw unauthorized('Invalid email address or password.');
  }

  if (!user.isActive) {
    throw new ApiError('This account has been deactivated. Please contact support.', 403);
  }

  const scope =
    user.role === USER_ROLES.SUPER_ADMIN ? {} : { ownerId: user._id, isActive: true };
  const businesses = await Business.find(scope).select('name slug category isActive').lean();

  return success({ token: signToken(user), user: publicUser(user), businesses });
});
