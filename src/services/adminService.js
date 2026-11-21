import mongoose from 'mongoose';
import { ApiError, badRequest, notFound } from '@/lib/http.js';
import { USER_ROLES, publicUser } from '@/lib/auth.js';
import { parseOptionalExpiry } from '@/lib/date.js';
import { User } from '@/models/User.js';
import { Business } from '@/models/Business.js';
import { Profile } from '@/models/Profile.js';
import { QrCodeAsset } from '@/models/QrCodeAsset.js';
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
      .select('name slug category phone whatsapp email website qrPermanentId qrRedirectMode businessCode isActive expiresAt logoUrl address googleReviewUrl reviewKeywords createdAt')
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

  if (body.isBanned !== undefined) {
    const ban = Boolean(body.isBanned);
    if (String(target._id) === String(actor?._id) && ban) {
      throw badRequest('You cannot ban your own currently signed-in account.');
    }
    updates.isBanned = ban;
    updates.isActive = !ban;
    updates.bannedAt = ban ? new Date() : null;
    updates.bannedReason = ban ? String(body.bannedReason || '').trim() : '';
  } else if (body.isActive !== undefined) {
    if (String(target._id) === String(actor?._id) && !body.isActive) {
      throw badRequest('You cannot suspend your own currently signed-in account.');
    }
    updates.isActive = Boolean(body.isActive);
    if (body.isActive) {
      updates.isBanned = false;
      updates.bannedAt = null;
      updates.bannedReason = '';
    }
  }

  if (body.expiresAt !== undefined) {
    updates.expiresAt = parseOptionalExpiry(body.expiresAt);
  }

  if (Object.keys(updates).length > 0) {
    await User.findByIdAndUpdate(userId, { $set: updates });
  }

  // Optionally update a linked business's expiration date & subscription end date together
  if (
    body.businessExpiryUpdate?.businessId &&
    mongoose.Types.ObjectId.isValid(body.businessExpiryUpdate.businessId)
  ) {
    const bizId = body.businessExpiryUpdate.businessId;
    const bizExpiry = parseOptionalExpiry(body.businessExpiryUpdate.expiresAt);
    await Promise.all([
      Business.findByIdAndUpdate(bizId, { $set: { expiresAt: bizExpiry } }),
      bizExpiry
        ? Subscription.updateMany({ businessId: bizId }, { $set: { currentPeriodEnd: bizExpiry } })
        : Promise.resolve(),
    ]);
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
export async function createUser({ name, email, password, role, expiresAt }, { actor, ipAddress = '' } = {}) {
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

  const parsedExpiresAt = expiresAt !== undefined ? parseOptionalExpiry(expiresAt) : null;

  const user = await User.create({
    name: trimmedName,
    email: normalizedEmail,
    password: rawPassword,
    role: resolvedRole,
    expiresAt: parsedExpiresAt,
  });

  await AuditLog.create({
    userId: actor?._id || null,
    action: 'ADMIN_USER_CREATED',
    resourceType: 'User',
    resourceId: user._id.toString(),
    details: { targetUserEmail: user.email, role: user.role, expiresAt: parsedExpiresAt },
    ipAddress,
  });

  return {
    ...publicUser(user),
    isActive: user.isActive,
    isBanned: user.isBanned,
    expiresAt: user.expiresAt,
    createdAt: user.createdAt,
  };
}

/** Update user active/banned state cleanly while guarding against locking out the current admin. */
export async function updateUserStatus(userId, body = {}, { actor, ipAddress = '' } = {}) {
  if (!mongoose.Types.ObjectId.isValid(userId)) throw badRequest('Invalid user id.');
  const target = await User.findById(userId);
  if (!target) throw notFound('User account not found.');

  const isSelf = String(target._id) === String(actor?._id);
  const action = body.action ? String(body.action).toLowerCase() : '';

  let nextActive = target.isActive;
  let nextBanned = Boolean(target.isBanned);
  let nextReason = target.bannedReason || '';
  let nextBannedAt = target.bannedAt || null;

  if (action === 'ban' || body.isBanned === true) {
    if (isSelf) throw badRequest('You cannot ban your own currently signed-in account.');
    nextBanned = true;
    nextActive = false;
    nextReason = String(body.bannedReason || '').trim();
    nextBannedAt = new Date();
  } else if (action === 'unban' || action === 'activate' || body.isBanned === false || body.isActive === true) {
    nextBanned = false;
    nextActive = true;
    nextReason = '';
    nextBannedAt = null;
  } else if (action === 'suspend' || body.isActive === false) {
    if (isSelf) throw badRequest('You cannot suspend your own currently signed-in account.');
    nextActive = false;
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        isActive: nextActive,
        isBanned: nextBanned,
        bannedReason: nextReason,
        bannedAt: nextBannedAt,
      },
    },
    { new: true }
  )
    .select('-password')
    .lean();

  await AuditLog.create({
    userId: actor?._id || null,
    action: nextBanned ? 'ADMIN_USER_BANNED' : nextActive ? 'ADMIN_USER_ACTIVATED' : 'ADMIN_USER_SUSPENDED',
    resourceType: 'User',
    resourceId: target._id.toString(),
    details: { targetEmail: target.email, isBanned: nextBanned, isActive: nextActive, bannedReason: nextReason },
    ipAddress,
  }).catch(() => {});

  return updated;
}

/**
 * Permanently delete a user account. By default, owned businesses are safely reassigned to the
 * acting super admin so live QR stands never break; pass `deleteBusinesses: true` to cascade-delete them.
 */
export async function deleteUser(userId, { actor, deleteBusinesses = false, ipAddress = '' } = {}) {
  if (!mongoose.Types.ObjectId.isValid(userId)) throw badRequest('Invalid user id.');
  const target = await User.findById(userId);
  if (!target) throw notFound('User account not found.');

  if (String(target._id) === String(actor?._id)) {
    throw badRequest('You cannot delete your own currently signed-in super admin account.');
  }

  const ownedBusinesses = await Business.find({ ownerId: target._id }).select('_id name slug').lean();
  const ownedIds = ownedBusinesses.map((b) => b._id);

  if (deleteBusinesses && ownedIds.length) {
    await Promise.all([
      Business.deleteMany({ _id: { $in: ownedIds } }),
      Profile.deleteMany({ businessId: { $in: ownedIds } }),
      Subscription.deleteMany({ businessId: { $in: ownedIds } }),
      ReviewDraft.deleteMany({ businessId: { $in: ownedIds } }),
      AnalyticsEvent.deleteMany({ businessId: { $in: ownedIds } }),
      QrCodeAsset.updateMany(
        { businessId: { $in: ownedIds } },
        { $set: { businessId: null, status: 'unassigned' } }
      ),
      User.updateMany({ businesses: { $in: ownedIds } }, { $pull: { businesses: { $in: ownedIds } } }),
    ]);
  } else if (ownedIds.length && actor?._id) {
    await Promise.all([
      Business.updateMany({ _id: { $in: ownedIds } }, { $set: { ownerId: actor._id } }),
      User.findByIdAndUpdate(actor._id, { $addToSet: { businesses: { $each: ownedIds } } }),
    ]);
  }

  await User.findByIdAndDelete(userId);

  await AuditLog.create({
    userId: actor?._id || null,
    action: 'ADMIN_USER_DELETED',
    resourceType: 'User',
    resourceId: target._id.toString(),
    details: {
      deletedEmail: target.email,
      deleteBusinesses: Boolean(deleteBusinesses),
      affectedBusinessCount: ownedIds.length,
    },
    ipAddress,
  }).catch(() => {});

  return {
    deletedUserId: String(target._id),
    email: target.email,
    affectedBusinesses: ownedIds.length,
    deleteBusinesses: Boolean(deleteBusinesses),
  };
}
