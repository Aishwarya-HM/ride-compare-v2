import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 mt-auto">
      <div className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-accent-600 dark:text-accent-400 mb-3">
              <Zap size={18}/> RideCompare
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              AI-powered fare comparison for Bengaluru commuters.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Pages</p>
            <div className="flex flex-col gap-2">
              {[['/','/'],['Compare','/compare'],['History','/history'],['Insights','/insights'],['About','/about']].map(([label,to])=>(
                <Link key={to} to={to} className="text-sm text-gray-500 dark:text-gray-400 hover:text-accent-600 dark:hover:text-accent-400 transition-colors">{label==='/'?'Home':label}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Disclaimer</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Prices are estimates and may differ from the actual fare in each app. Rate cards last updated: <span className="font-medium">Dec 2024</span>. RideCompare is not affiliated with Ola, Uber, or Namma Yatri.
            </p>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} RideCompare. For informational purposes only.
        </div>
      </div>
    </footer>
  );
}
