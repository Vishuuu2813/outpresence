import { Nfc } from 'lucide-react';
import { AssetActivationForm } from '@/components/profile/AssetActivationForm.jsx';

const CARD_TYPE_LABELS = {
  nfc_card: 'NFC smart card',
  acrylic_stand: 'Acrylic stand',
  wooden_stand: 'Wooden stand',
  table_sticker: 'Table sticker',
  metal_card: 'Metal card',
  custom: 'Custom asset',
};

/** `/p/<code>` for a printed asset that has no business yet. The card already exists. */
export function UnassignedAssetPage({ asset }) {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-900 px-5 py-12 text-white">
      <div className="w-full max-w-md">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
            <Nfc className="h-6 w-6" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
            {CARD_TYPE_LABELS[asset?.cardType] || 'Smart asset'} · {asset?.code}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight">This card is ready to activate</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-white/60">
            It is not linked to a business yet. Enter your business ID, slug or exact name to pair it
            now - no login needed.
          </p>
        </div>

        <div className="mt-7 rounded-3xl bg-white p-5 text-ink-900 shadow-2xl sm:p-6">
          <AssetActivationForm assetCode={asset?.code} />
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-transparent.png" alt="OutPresence" className="h-5 w-5 rounded bg-white p-0.5 object-contain" />
          <span>Powered by OutPresence</span>
        </div>
      </div>
    </div>
  );
}

export default UnassignedAssetPage;
