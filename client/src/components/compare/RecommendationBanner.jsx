import { Sparkles } from 'lucide-react';
export default function RecommendationBanner({ recommendation, reason, saving }) {
  if (!recommendation) return null;
  return (
    <div className="rounded-xl bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-800 p-4 flex gap-3 items-start">
      <Sparkles size={18} className="text-accent-600 dark:text-accent-400 flex-shrink-0 mt-0.5"/>
      <div>
        <p className="text-sm font-semibold text-accent-800 dark:text-accent-300">
          Agent recommends: {recommendation}
          {saving > 0 && <span className="ml-2 text-xs font-normal text-accent-600 dark:text-accent-400">· saves ₹{saving} vs most expensive</span>}
        </p>
        {reason && <p className="text-xs text-accent-700 dark:text-accent-400 mt-1 leading-relaxed">{reason}</p>}
      </div>
    </div>
  );
}
