import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ENV } from './env.js';
import { forbidden, unauthorized, badRequest } from './http.js';
import { User } from '@/models/User.js';
import { Business } from '@/models/Business.js';

export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  BUSINESS_OWNER: 'business_owner',
};

export function signToken(user) {
  return jwt.sign({ id: String(user._id), role: user.role }, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN,
  });
}

function extractToken(request) {
  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();

  // Fallback: cookie session (useful for server-rendered dashboard pages).
  const cookie = request.cookies?.get?.('outpresence_token')?.value;
  return cookie || null;
}

/** Resolve the authenticated user or throw 401. */
export async function requireUser(request) {
  const token = extractToken(request);
  if (!token) throw unauthorized('Authentication required. No valid authorization token provided.');

  let decoded;
  try {
    decoded = jwt.verify(token, ENV.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw unauthorized('Session token expired. Please log in again.');
    }
    throw unauthorized('Invalid authentication token.');
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user || user.isBanned || !user.isActive) {
    throw unauthorized('User account is invalid, banned, or inactive.');
  }
  if (user.expiresAt && new Date(user.expiresAt).getTime() <= Date.now()) {
    throw unauthorized('Your account access has expired. Please contact support to renew.');
  }

  return user;
}

/** Resolve the authenticated user or return null (for optional auth). */
export async function optionalUser(request) {
  try {
    return await requireUser(request);
  } catch {
    return null;
  }
}

export async function requireSuperAdmin(request) {
  const user = await requireUser(request);
  if (user.role !== USER_ROLES.SUPER_ADMIN) {
    throw forbidden('Super admin privileges are required for this action.');
  }
  return user;
}

/**
 * Multi-tenant guard: a business owner may only touch their own business.
 * Super admins bypass the ownership check.
 */
export async function requireTenant(request, businessId, user) {
  const actor = user || (await requireUser(request));

  if (actor.role === USER_ROLES.SUPER_ADMIN) return { user: actor, business: null };

  if (!businessId) throw badRequest('Business identifier is required for tenant validation.');
  if (!mongoose.Types.ObjectId.isValid(businessId)) {
    throw badRequest('Invalid business identifier format.');
  }

  const business = await Business.findOne({
    _id: businessId,
    ownerId: actor._id,
    isActive: true,
  });

  if (!business) {
    throw forbidden('Access denied. You do not have authorization to access this business data.');
  }

  return { user: actor, business };
}

/** Public-safe user payload used by auth endpoints. */
export function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    expiresAt: user.expiresAt || null,
  };
}
