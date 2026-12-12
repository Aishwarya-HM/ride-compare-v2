const OPTS = [{k:'bestValue',l:'Best Value'},{k:'cheapest',l:'Cheapest'},{k:'fastest',l:'Fastest'}];
export default function SortToggle({ value, onChange }) {
  return (
    <div className="flex gap-1" role="group" aria-label="Sort results">
      {OPTS.map(o=>(
        <button key={o.k} type="button" onClick={()=>onChange(o.k)} aria-pressed={value===o.k}
          className={`min-h-[36px] px-4 rounded-lg text-sm font-medium transition-colors border ${value===o.k ? 'bg-accent-600 text-white border-accent-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-accent-400'}`}>
          {o.l}
        </button>
      ))}
    </div>
  );
}
