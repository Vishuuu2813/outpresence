import mongoose from 'mongoose';
import { ApiError, badRequest, notFound } from '@/lib/http.js';
import { USER_ROLES, publicUser } from '@/lib/auth.js';
import { User } from '@/models/User.js';
import { Business } from '@/models/Business.js';
import { AuditLog } from '@/models/AuditLog.js';
import { Subscription } from '@/models/Subscription.js';
import { ReviewDraft } from '@/models/ReviewDraft.js';
import { AnalyticsEvent } from '@/models/AnalyticsEvent.js';

const VALID_ROLES = new Set(Object.values(USER_ROLES));

/** Every account, newest first, with full linked business metadata. */
export async function listUsers() {
  return User.find()
    .select('-password')
    .populate('businesses', 'name slug category phone whatsapp qrPermanentId businessCode isActive address googleReviewUrl createdAt')
    .sort({ createdAt: -1 })
    .lean();
}

/** Deep inspection payload for an account: businesses, subscriptions, drafts, telemetry, audit logs. */
export async function getUserDetails(userId) {
  if (!mongoose.Types.ObjectId.isValid(userId)) throw badRequest('Invalid user id.');
  const user = await User.findById(userId).select('-password').lean();
  if (!user) throw notFound('User account not found.');

  const linkedIds = Array.isArray(user.businesses) ? user.businesses : [];
  const [ownedBusinesses, allBusinesses, recentLogs] = await Promise.all([
    Business.find({
      $or: [{ ownerId: user._id }, ...(linkedIds.length ? [{ _id: { $in: linkedIds } }] : [])],
    })
      .select('name slug category phone whatsapp email website qrPermanentId qrRedirectMode businessCode isActive logoUrl address googleReviewUrl reviewKeywords createdAt')
      .sort({ createdAt: -1 })
      .lean(),
    Business.find().select('name slug category ownerId qrPermanentId businessCode').sort({ name: 1 }).lean(),
    AuditLog.find({ $or: [{ userId: user._id }, { resourceId: String(user._id) }] })
      .select('action resourceType details ipAddress createdAt businessId')
      .populate('businessId', 'name slug')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ]);

  const bizIds = ownedBusinesses.map((b) => b._id);
  const [subscriptions, draftCount, scanCount] = bizIds.length
    ? await Promise.all([
        Subscription.find({ businessId: { $in: bizIds } }).populate('planId', 'name code priceMonthly').lean(),
        ReviewDraft.countDocuments({ businessId: { $in: bizIds } }),
        AnalyticsEvent.countDocuments({ businessId: { $in: bizIds }, eventType: 'qr_visit' }),
      ])
    : [[], 0, 0];

  const subByBiz = new Map(subscriptions.map((s) => [String(s.businessId), s]));
  const businessesWithPlan = ownedBusinesses.map((b) => ({
    ...b,
    subscription: subByBiz.get(String(b._id)) || null,
  }));

  return {
    user,
    businesses: businessesWithPlan,
    allBusinesses,
    recentLogs,
    stats: {
      businessCount: businessesWithPlan.length,
      draftCount,
      scanCount,
      auditCount: recentLogs.length,
    },
  };
}

/** Update user profile, role, status, or link/unlink businesses directly from /admin/users. */
export async function updateUser(userId, body, { actor, ipAddress = '' } = {}) {
  if (!mongoose.Types.ObjectId.isValid(userId)) throw badRequest('Invalid user id.');
  const target = await User.findById(userId);
  if (!target) throw notFound('User account not found.');

  const updates = {};
  if (body.name !== undefined) {
    const trimmed = String(body.name || '').trim();
    if (!trimmed) throw badRequest('Name cannot be empty.');
    updates.name = trimmed;
  }

  if (body.email !== undefined) {
    const normalized = String(body.email || '').toLowerCase().trim();
    if (!normalized) throw badRequest('Email cannot be empty.');
    const conflict = await User.findOne({ email: normalized, _id: { $ne: target._id } }).lean();
    if (conflict) throw new ApiError('Another account already uses that email.', 409);
    updates.email = normalized;
  }

  if (body.role !== undefined) {
    const resolved = String(body.role);
    if (!VALID_ROLES.has(resolved)) throw badRequest('Invalid role.');
    if (String(target._id) === String(actor?._id) && resolved !== USER_ROLES.SUPER_ADMIN) {
      throw badRequest('You cannot demote your own currently active super admin account.');
    }
    updates.role = resolved;
  }

  if (body.isActive !== undefined) {
    if (String(target._id) === String(actor?._id) && !body.isActive) {
      throw badRequest('You cannot suspend your own currently signed-in account.');
    }
    updates.isActive = Boolean(body.isActive);
  }

  if (Object.keys(updates).length > 0) {
    await User.findByIdAndUpdate(userId, { $set: updates });
  }

  // Link an existing business to this user
  if (body.assignBusinessId && mongoose.Types.ObjectId.isValid(body.assignBusinessId)) {
    const biz = await Business.findById(body.assignBusinessId);
    if (!biz) throw notFound('Business to assign not found.');
    const oldOwnerId = biz.ownerId;
    await Promise.all([
      Business.findByIdAndUpdate(biz._id, { $set: { ownerId: target._id } }),
      User.findByIdAndUpdate(target._id, { $addToSet: { businesses: biz._id } }),
      oldOwnerId && String(oldOwnerId) !== String(target._id)
        ? User.findByIdAndUpdate(oldOwnerId, { $pull: { businesses: biz._id } })
        : Promise.resolve(),
    ]);
  }

  // Detach business reference from user (keeps Business owned or leaves admin access)
  if (body.unassignBusinessId && mongoose.Types.ObjectId.isValid(body.unassignBusinessId)) {
    await User.findByIdAndUpdate(target._id, { $pull: { businesses: body.unassignBusinessId } });
  }

  await AuditLog.create({
    userId: actor?._id || null,
    action: 'ADMIN_USER_UPDATED',
    resourceType: 'User',
    resourceId: target._id.toString(),
    details: {
      targetEmail: updates.email || target.email,
      updatedFields: Object.keys(updates),
      assignBusinessId: body.assignBusinessId || undefined,
      unassignBusinessId: body.unassignBusinessId || undefined,
    },
    ipAddress,
  }).catch(() => {});

  return getUserDetails(userId);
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
