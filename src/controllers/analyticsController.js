import { AnalyticsService } from '@/services/analyticsService.js';
import { ANALYTICS_EVENTS } from '@/constants/index.js';

export async function recordPublicEvent(req, res, next) {
  try {
    const { businessId, eventType, source, visitorFingerprint, metadata } = req.body;

    const allowedEvents = Object.values(ANALYTICS_EVENTS);
    if (!eventType || !allowedEvents.includes(eventType)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid or missing analytics event type.' },
      });
    }

    if (!businessId) {
      return res.status(400).json({
        success: false,
        error: { message: 'Business identifier is required.' },
      });
    }

    const userAgent = req.headers['user-agent'] || '';
    const isMobile = /mobile|iphone|android|ipod|ipad|blackberry/i.test(userAgent);
    const deviceType = isMobile ? 'mobile' : 'desktop';

    await AnalyticsService.recordEvent({
      businessId,
      eventType,
      source: source || 'direct',
      deviceType,
      visitorFingerprint: visitorFingerprint || '',
      metadata: metadata || {},
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function getBusinessDashboard(req, res, next) {
  try {
    const { businessId } = req.params;
    const days = parseInt(req.query.days || '30', 10);

    const metrics = await AnalyticsService.getBusinessDashboardMetrics(businessId, days);

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    next(error);
  }
}
