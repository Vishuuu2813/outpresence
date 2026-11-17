import mongoose from 'mongoose';
import { AnalyticsEvent } from '@/models/AnalyticsEvent.js';
import { logger } from '@/lib/utils/logger.js';

// In-memory dedup cache: key = `${businessId}:${eventType}:${fingerprint}`, value = timestamp ms
// Prevents redundant DB findOne calls that were blocking every QR scan response
const _dedupCache = new Map();
const DEDUP_TTL_MS = 10_000; // 10 seconds - matches DB-level window

// Auto-cleanup stale entries every 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const [k, ts] of _dedupCache.entries()) {
    if (now - ts > DEDUP_TTL_MS) _dedupCache.delete(k);
  }
}, 60_000).unref?.(); // .unref() so it doesn't prevent Node process exit

export class AnalyticsService {
  /**
   * Records a user interaction event with deduplication protection.
   * FIRE-AND-FORGET: this method returns immediately and never blocks the caller.
   */
  static recordEvent({
    businessId,
    eventType,
    source = 'direct',
    deviceType = 'mobile',
    visitorFingerprint = '',
    metadata = {},
  }) {
    if (!businessId || !eventType) return Promise.resolve();

    // In-memory dedup â€” avoids a DB roundtrip on every QR scan
    if (visitorFingerprint) {
      const cacheKey = `${businessId}:${eventType}:${visitorFingerprint}`;
      const lastSeen = _dedupCache.get(cacheKey);
      if (lastSeen && Date.now() - lastSeen < DEDUP_TTL_MS) {
        return Promise.resolve(); // duplicate within window â€” skip silently
      }
      _dedupCache.set(cacheKey, Date.now());
    }

    // Fire-and-forget: never awaited, runs in background
    return AnalyticsEvent.create({
      businessId,
      eventType,
      source,
      deviceType,
      visitorFingerprint,
      metadata,
    }).catch(() => {}); // silent failure
  }


  /**
   * Retrieves aggregated dashboard metrics for a business.
   */
  static async getBusinessDashboardMetrics(businessId, days = 30) {
    const bId = new mongoose.Types.ObjectId(businessId);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Aggregate counts by event type
    const eventCounts = await AnalyticsEvent.aggregate([
      {
        $match: {
          businessId: bId,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
        },
      },
    ]);

    const countsMap = {};
    eventCounts.forEach((item) => {
      countsMap[item._id] = item.count;
    });

    // Daily views & QR scans trend
    const dailyTrends = await AnalyticsEvent.aggregate([
      {
        $match: {
          businessId: bId,
          createdAt: { $gte: startDate },
          eventType: { $in: ['profile_view', 'qr_visit', 'google_review_link_click'] },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            eventType: '$eventType',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);

    // Top action clicks breakdown
    const actionEvents = [
      'whatsapp_click',
      'phone_click',
      'instagram_click',
      'website_click',
      'directions_click',
    ];
    const actionBreakdown = actionEvents.map((action) => ({
      action,
      count: countsMap[action] || 0,
    }));

    // Recent 15 events
    const recentActivity = await AnalyticsEvent.find({ businessId: bId })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean();

    // Unique visitors count based on distinct fingerprints
    const uniqueVisitors = await AnalyticsEvent.distinct('visitorFingerprint', {
      businessId: bId,
      createdAt: { $gte: startDate },
      visitorFingerprint: { $ne: '' },
    });

    return {
      periodDays: days,
      summary: {
        totalViews: (countsMap['profile_view'] || 0) + (countsMap['qr_visit'] || 0),
        qrScans: countsMap['qr_visit'] || 0,
        uniqueVisitors: uniqueVisitors.length,
        reviewAssistantOpens: countsMap['review_assistant_open'] || 0,
        reviewDraftsGenerated: countsMap['review_draft_generated'] || 0,
        googleReviewClicks: countsMap['google_review_link_click'] || 0,
        totalActions: actionBreakdown.reduce((acc, curr) => acc + curr.count, 0),
      },
      actionBreakdown,
      dailyTrends,
      recentActivity,
    };
  }
}
