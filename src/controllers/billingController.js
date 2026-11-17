import { Plan } from '@/models/Plan.js';
import { Subscription } from '@/models/Subscription.js';
import { AuditLog } from '@/models/AuditLog.js';
import { ENV } from '@/lib/env.js';

export async function getPlans(req, res, next) {
  try {
    let plans = await Plan.find({ isActive: true }).sort({ priceMonthly: 1 }).lean();

    // If plans table is not yet seeded, provide defaults
    if (!plans || plans.length === 0) {
      plans = [
        {
          code: 'starter',
          name: 'Starter Plan',
          priceMonthly: 249,
          description: 'Single location, dynamic QR/NFC, smart review drafting, and 30-day analytics.',
          features: {
            aiDraftLimitMonthly: 100,
            maxPhotos: 10,
            customDesignEnabled: false,
            analyticsDepthDays: 30,
            printTemplatesEnabled: true,
          },
        },
        {
          code: 'growth',
          name: 'Growth Plan',
          priceMonthly: 499,
          description: 'Ideal for popular venues. Includes 500 AI review drafts and custom color styling.',
          features: {
            aiDraftLimitMonthly: 500,
            maxPhotos: 25,
            customDesignEnabled: true,
            analyticsDepthDays: 90,
            printTemplatesEnabled: true,
          },
        },
        {
          code: 'business',
          name: 'Business Pro',
          priceMonthly: 999,
          description: 'High volume, priority support, full custom mini-site branding, unlimited review drafts.',
          features: {
            aiDraftLimitMonthly: 2500,
            maxPhotos: 100,
            customDesignEnabled: true,
            analyticsDepthDays: 365,
            printTemplatesEnabled: true,
          },
        },
      ];
    }

    res.json({
      success: true,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSubscription(req, res, next) {
  try {
    const { businessId } = req.params;

    let subscription = await Subscription.findOne({ businessId })
      .populate('planId')
      .lean();

    if (!subscription) {
      // Find or create default starter plan
      const defaultPlan = await Plan.findOne({ code: 'starter' });
      subscription = await Subscription.create({
        businessId,
        planId: defaultPlan?._id,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
      subscription = await Subscription.findById(subscription._id).populate('planId').lean();
    }

    res.json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    next(error);
  }
}

export async function changePlan(req, res, next) {
  try {
    const { businessId } = req.params;
    const { planCode } = req.body;

    const plan = await Plan.findOne({ code: planCode });
    if (!plan) {
      return res.status(404).json({
        success: false,
        error: { message: 'Plan not found.' },
      });
    }

    const subscription = await Subscription.findOneAndUpdate(
      { businessId },
      {
        $set: {
          planId: plan._id,
          status: 'active',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
      { new: true, upsert: true }
    ).populate('planId');

    await AuditLog.create({
      userId: req.user._id,
      businessId,
      action: 'PLAN_CHANGED',
      resourceType: 'Subscription',
      resourceId: subscription._id.toString(),
      details: { newPlan: planCode },
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    next(error);
  }
}
