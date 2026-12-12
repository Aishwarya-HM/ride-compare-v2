import { CloudRain } from 'lucide-react';
export default function RainToggle({ value, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <CloudRain size={16} className="text-blue-400"/>
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Rain</span>
      <div className="relative">
        <input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)} className="sr-only"/>
        <div onClick={()=>onChange(!value)}
          className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${value?'bg-accent-600':'bg-gray-200 dark:bg-gray-700'}`}>
          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${value?'translate-x-5':''}`}/>
        </div>
      </div>
      {value && <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">+0.2× surge</span>}
    </label>
  );
}
