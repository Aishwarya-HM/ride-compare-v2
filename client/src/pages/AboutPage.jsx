export default function AboutPage() {
  return (
    <div className="container py-10 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">About & Methodology</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none space-y-6 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">How fares are estimated</h2>
          <p>RideCompare computes fares using a standard formula:<br/><code className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs">fare = (baseFare + perKmRate × distanceKm + perMinuteRate × durationMin) × surgeFactor</code></p>
          <p className="mt-3">All rate values come from <code>config/rateCards.json</code>. These are manually updated from published sources and are marked with a "last updated" date.</p>
        </section>
        <section className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Surge pricing rules</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Weekdays 8–10 AM and 5–9 PM IST → <strong>1.3×</strong></li>
            <li>Weekends → <strong>1.1×</strong></li>
            <li>All other times → <strong>1.0×</strong></li>
            <li>Rain toggle adds <strong>+0.2×</strong> to any tier</li>
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Distance calculation</h2>
          <p>Road distance is estimated as haversine (straight-line) distance × 1.3 road factor. Travel time uses a time-of-day speed heuristic (20 km/h peak, 30 km/h off-peak).</p>
        </section>
        <section className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Disclaimer</h2>
          <p className="text-amber-700 dark:text-amber-400 font-medium">Prices are estimates and may differ from the actual fare in each app.</p>
          <p className="mt-2">RideCompare is not affiliated with Ola, Uber, or Namma Yatri. No live pricing APIs are used. No scraping occurs. Final fares are determined by the respective services.</p>
        </section>
      </div>
    </div>
  );
}
