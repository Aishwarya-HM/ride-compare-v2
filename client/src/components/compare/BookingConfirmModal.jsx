import { AlertTriangle, X } from 'lucide-react';
import { confirmBooking } from '../../lib/api.js';
import { useState } from 'react';

function buildDeepLink(tpl, {pickupLat,pickupLng,dropLat,dropLng}) {
  return tpl.replace('{pickupLat}',pickupLat.toFixed(6)).replace('{pickupLng}',pickupLng.toFixed(6))
            .replace('{dropLat}',dropLat.toFixed(6)).replace('{dropLng}',dropLng.toFixed(6));
}

const DEEP_LINKS = {
  ola:        { native:'olacabs://book?pickup_lat={pickupLat}&pickup_lng={pickupLng}&drop_lat={dropLat}&drop_lng={dropLng}', web:'https://book.olacabs.com/?pickup_lat={pickupLat}&pickup_lng={pickupLng}&drop_lat={dropLat}&drop_lng={dropLng}' },
  uber:       { native:'uber://?action=setPickup&pickup[latitude]={pickupLat}&pickup[longitude]={pickupLng}&dropoff[latitude]={dropLat}&dropoff[longitude]={dropLng}', web:'https://m.uber.com/ul/?pickup[latitude]={pickupLat}&pickup[longitude]={pickupLng}&dropoff[latitude]={dropLat}&dropoff[longitude]={dropLng}' },
  nammaYatri: { native:'yatri://booking?slat={pickupLat}&slng={pickupLng}&dlat={dropLat}&dlng={dropLng}', web:'https://nammayatri.in/link/rider/SJ8D?source_lat={pickupLat}&source_lng={pickupLng}&dest_lat={dropLat}&dest_lng={dropLng}' },
};

export default function BookingConfirmModal({ result, tripCoords, pickupAddress, dropAddress, onClose }) {
  const [loading, setLoading] = useState(false);
  if (!result) return null;

  async function handleConfirm() {
    setLoading(true);
    try {
      await confirmBooking(result.service, tripCoords, null);
    } catch {}
    // Deep link
    const links = DEEP_LINKS[result.service];
    if (links && tripCoords) {
      const nativeUrl = buildDeepLink(links.native, tripCoords);
      const webUrl    = buildDeepLink(links.web, tripCoords);
      window.location.assign(nativeUrl);
      setTimeout(() => { if (!document.hidden) window.open(webUrl, '_blank', 'noopener'); }, 2000);
    }
    setLoading(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 btn-ghost p-2 min-w-[44px]" aria-label="Close"><X size={18}/></button>

        <h2 id="modal-title" className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Book with {result.displayName}
        </h2>

        <div className="space-y-3 mb-5">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-sm space-y-2">
            <div className="flex justify-between"><span className="text-gray-500">From</span><span className="font-medium text-right max-w-[180px] truncate">{pickupAddress}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">To</span><span className="font-medium text-right max-w-[180px] truncate">{dropAddress}</span></div>
            <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
              <span className="text-gray-500">Estimated fare</span>
              <span className="font-bold text-gray-900 dark:text-white">₹{result.fareMin} – ₹{result.fareMax}</span>
            </div>
            <p className="text-xs text-gray-400">"Estimated" — final price is set by {result.displayName}.</p>
          </div>

          <div className="flex gap-2 items-start bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
            <AlertTriangle size={16} className="text-amber-500 flex-shrink-0 mt-0.5"/>
            <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
              You will be redirected to {result.displayName} to complete your booking. The final price is set by {result.displayName}.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleConfirm} disabled={loading} className="btn-primary flex-1">
            {loading ? 'Opening…' : `Confirm & Book`}
          </button>
        </div>
      </div>
    </div>
  );
}
