#!/usr/bin/env node
/**
 * Idempotent seed for OutPresence.
 *
 * Creates/refreshes the three billing plans and, when a password is supplied,
 * one super admin. It never deletes data - running it twice is safe.
 *
 *   npm run seed                                        # plans only
 *   SEED_ADMIN_PASSWORD=changeme123 npm run seed         # plans + super admin
 *
 * Optional overrides: SEED_ADMIN_EMAIL, SEED_ADMIN_NAME.
 */

import mongoose from 'mongoose';
import { ENV } from '../src/lib/env.js';
import { User } from '../src/models/User.js';
import { Plan } from '../src/models/Plan.js';

const ADMIN_EMAIL = (process.env.SEED_ADMIN_EMAIL || 'admin@outpresence.app').toLowerCase();
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || '';
const ADMIN_NAME = process.env.SEED_ADMIN_NAME || 'OutPresence Admin';

const PLANS = [
  {
    code: 'starter',
    name: 'Starter',
    priceMonthly: 249,
    description:
      'Single location, dynamic QR/NFC asset, smart review drafting and 30-day analytics.',
    features: {
      aiDraftLimitMonthly: 100,
      maxPhotos: 10,
      customDesignEnabled: false,
      analyticsDepthDays: 30,
      printTemplatesEnabled: true,
      qrCustomization: true,
    },
  },
  {
    code: 'growth',
    name: 'Growth',
    priceMonthly: 499,
    description:
      'For busy venues: 500 AI drafts, custom colour styling and 90-day analytics.',
    features: {
      aiDraftLimitMonthly: 500,
      maxPhotos: 25,
      customDesignEnabled: true,
      analyticsDepthDays: 90,
      printTemplatesEnabled: true,
      qrCustomization: true,
    },
  },
  {
    code: 'business',
    name: 'Business Pro',
    priceMonthly: 999,
    description:
      'Multi-team operations: unlimited-feel draft allowance, custom card studio and a full year of analytics.',
    features: {
      aiDraftLimitMonthly: 2000,
      maxPhotos: 60,
      customDesignEnabled: true,
      analyticsDepthDays: 365,
      printTemplatesEnabled: true,
      qrCustomization: true,
    },
  },
];

async function seedPlans() {
  for (const plan of PLANS) {
    await Plan.findOneAndUpdate(
      { code: plan.code },
      { $set: plan },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    );
    console.log(`  plan ready      ${plan.code.padEnd(9)} Rs ${plan.priceMonthly}/mo`);
  }
}

async function seedAdmin() {
  if (!ADMIN_PASSWORD) {
    console.log('  admin skipped   set SEED_ADMIN_PASSWORD to create a super admin');
    return;
  }

  if (ADMIN_PASSWORD.length < 6) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 6 characters long.');
  }

  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    console.log(`  admin exists    ${existing.email} (${existing.role})`);
    return;
  }

  const admin = await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: 'super_admin',
    isActive: true,
  });

  console.log(`  super admin     ${admin.email}`);
}

async function main() {
  console.log('OutPresence seed');

  await mongoose.connect(ENV.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log(`  connected       db "${mongoose.connection.name}"`);

  await seedPlans();
  await seedAdmin();

  await mongoose.disconnect();
  console.log('done');
}

main().catch(async (error) => {
  console.error(`seed failed: ${error.message}`);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
