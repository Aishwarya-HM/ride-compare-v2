const TYPES = [{k:'auto',l:'Auto'},{k:'cabMini',l:'Cab Mini'},{k:'cabSedan',l:'Cab Sedan'},{k:'bike',l:'Bike'}];
export default function RideTypeSelector({ value, onChange }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Ride Type</p>
      <div className="flex gap-2 flex-wrap">
        {TYPES.map(t=>(
          <button key={t.k} type="button" onClick={()=>onChange(t.k)} aria-pressed={value===t.k}
            className={`min-h-[44px] px-4 rounded-lg text-sm font-medium border transition-colors ${value===t.k ? 'bg-accent-600 text-white border-accent-600' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-accent-400'}`}>
            {t.l}
          </button>
        ))}
      </div>
    </div>
  );
}
