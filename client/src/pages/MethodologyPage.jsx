export default function MethodologyPage() {
  return (
    <div className="container py-10 max-w-2xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color:'var(--color-text)' }}>Methodology</h1>
      <p className="text-sm mb-8" style={{ color:'var(--color-text-muted)' }}>How RideCompare estimates fares, ETAs, and ranks options.</p>
      <div className="space-y-6">
        {[
          { title:'Fare formula', body:<>
            <code className="block px-4 py-3 rounded-lg text-xs mb-3" style={{ background:'var(--color-surface-2)', fontFamily:'var(--font-mono)', color:'var(--color-text)' }}>
              fare = round2( (baseFare + perKmRate × distanceKm + perMinuteRate × durationMin) × surgeFactor )
            </code>
            <p>All rate values come from <code>config/rateCards.json</code>. These are updated manually from published rate sources and tagged with a "last updated" date.</p>
          </>},
          { title:'Surge factor', body:<>
            <table className="w-full text-sm border-collapse mb-2">
              <thead><tr className="border-b" style={{ borderColor:'var(--color-border)' }}>
                <th className="text-left py-2 font-semibold" style={{ color:'var(--color-text)' }}>Condition</th>
                <th className="text-right py-2 font-semibold fare" style={{ color:'var(--color-text)' }}>Multiplier</th>
              </tr></thead>
              <tbody>
                {[['Weekday 8–10 AM or 5–9 PM (IST)','1.3×'],['Weekend (Sat/Sun)','1.1×'],['All other times','1.0×'],['Rain toggle on','+0.2× added to above']].map(([c,m])=>(
                  <tr key={c} className="border-b" style={{ borderColor:'var(--color-border)' }}>
                    <td className="py-2" style={{ color:'var(--color-text-muted)' }}>{c}</td>
                    <td className="py-2 text-right fare font-semibold" style={{ color:'var(--color-text)', fontVariantNumeric:'tabular-nums' }}>{m}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>},
          { title:'Distance and duration', body:'Road distance is estimated as haversine (straight-line) distance × 1.3 road factor. Travel time uses a time-of-day speed heuristic: 20 km/h during peak hours, 30 km/h otherwise.' },
          { title:'Price range', body:'Every estimated fare is shown as ±10% around the computed value (fareMin = fare × 0.9, fareMax = fare × 1.1) to represent natural fare variation.' },
          { title:'Known limitations', body:'Rate cards are updated manually and may lag behind actual service pricing. No live pricing APIs are used. Actual fares depend on live traffic, tolls, driver availability, and service-specific surge logic that may differ from our model.' },
        ].map(s => (
          <div key={s.title} className="card p-5">
            <h2 className="font-semibold text-base mb-3" style={{ color:'var(--color-text)' }}>{s.title}</h2>
            <div className="text-sm leading-relaxed" style={{ color:'var(--color-text-muted)' }}>{s.body}</div>
          </div>
        ))}
        <div className="card p-5 border" style={{ borderColor:'var(--color-warning)', background:'var(--color-warning-bg)' }}>
          <p className="text-sm font-semibold" style={{ color:'var(--color-warning)' }}>Disclaimer</p>
          <p className="text-sm mt-1" style={{ color:'var(--color-warning)' }}>Prices are estimates and may differ from the actual fare in each app. RideCompare is not affiliated with Ola, Uber, or Namma Yatri.</p>
        </div>
      </div>
    </div>
  );
}
