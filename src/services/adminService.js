import { ApiError, badRequest } from '@/lib/http.js';
import { USER_ROLES, publicUser } from '@/lib/auth.js';
import { User } from '@/models/User.js';
import { AuditLog } from '@/models/AuditLog.js';

const VALID_ROLES = new Set(Object.values(USER_ROLES));

/** Every account, newest first, with the businesses each one owns. */
export async function listUsers() {
  return User.find()
    .select('-password')
    .populate('businesses', 'name slug category phone')
    .sort({ createdAt: -1 })
    .lean();
}

/**
 * Provision an account. Public self-signup is closed, so an administrator is
 * the only way a business owner gets a login besides the seed script.
 */
export async function createUser({ name, email, password, role }, { actor, ipAddress = '' } = {}) {
  const trimmedName = String(name || '').trim();
  const normalizedEmail = String(email || '').toLowerCase().trim();
  const rawPassword = String(password || '');

  if (!trimmedName || !normalizedEmail || !rawPassword) {
    throw badRequest('Name, email, and password are required.');
  }

  if (rawPassword.length < 6) {
    throw badRequest('Password must be at least 6 characters long.');
  }

  const resolvedRole = role ? String(role) : USER_ROLES.BUSINESS_OWNER;
  if (!VALID_ROLES.has(resolvedRole)) {
    throw badRequest('Role must be either business_owner or super_admin.');
  }

  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new ApiError('An account with this email address already exists.', 409);
  }

  const user = await User.create({
    name: trimmedName,
    email: normalizedEmail,
    password: rawPassword,
    role: resolvedRole,
  });

  await AuditLog.create({
    userId: actor?._id || null,
    action: 'ADMIN_USER_CREATED',
    resourceType: 'User',
    resourceId: user._id.toString(),
    details: { targetUserEmail: user.email, role: user.role },
    ipAddress,
  });

  return { ...publicUser(user), isActive: user.isActive, createdAt: user.createdAt };
}
