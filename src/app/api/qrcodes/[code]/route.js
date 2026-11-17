import { handler, notFound, success } from '@/lib/http.js';
import { resolvePublicTarget } from '@/services/profileService.js';

/**
 * Fallback used by printed cards: a code resolves to its business, or reports that the
 * asset is still waiting for activation instead of 404-ing.
 */
export const GET = handler(async (request, { params }) => {
  const { code } = await params;
  const { business, asset, isUnassignedAsset } = await resolvePublicTarget(code);

  if (isUnassignedAsset) {
    return success({
      isUnassignedAsset: true,
      assetCode: asset.code,
      batchName: asset.batchName || 'NFC Smart Card',
      cardType: asset.cardType || 'nfc_card',
      scanCount: asset.scanCount,
      message:
        'This physical NFC card or QR stand is ready for activation and not yet assigned to any business.',
    });
  }

  if (!business) throw notFound('No business or asset is linked to this code.');

  return success({
    isUnassignedAsset: false,
    assetCode: asset?.code || null,
    profileUrl: `/p/${business.slug}`,
    business: {
      _id: business._id,
      name: business.name,
      slug: business.slug,
      qrPermanentId: business.qrPermanentId,
      qrRedirectMode: business.qrRedirectMode,
      googleReviewUrl: business.googleReviewUrl,
    },
  });
});
