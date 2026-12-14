export function TermsPage() {
  return (
    <div className="container py-10 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6" style={{ color:'var(--color-text)' }}>Terms of Use</h1>
      <div className="card p-6 space-y-4 text-sm leading-relaxed" style={{ color:'var(--color-text-muted)' }}>
        <p>By using RideCompare, you agree to these terms. RideCompare provides estimated fare comparisons for informational purposes only.</p>
        <p><strong style={{ color:'var(--color-text)' }}>No affiliation.</strong> RideCompare is not affiliated with, endorsed by, or connected to Ola, Uber, or Namma Yatri in any way.</p>
        <p><strong style={{ color:'var(--color-text)' }}>Estimates only.</strong> All fares shown are estimates derived from publicly available rate cards. Actual fares are determined solely by the respective ride-hailing service.</p>
        <p><strong style={{ color:'var(--color-text)' }}>No booking.</strong> RideCompare does not process bookings or payments. Clicking "Book" redirects you to the service's own platform.</p>
        <p><strong style={{ color:'var(--color-text)' }}>Use at your own discretion.</strong> RideCompare is provided as-is. We make no guarantees about accuracy, availability, or fitness for any particular purpose.</p>
        <p className="text-xs pt-2" style={{ color:'var(--color-text-faint)' }}>Last updated: December 2024</p>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container py-10 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6" style={{ color:'var(--color-text)' }}>Privacy Policy</h1>
      <div className="card p-6 space-y-4 text-sm leading-relaxed" style={{ color:'var(--color-text-muted)' }}>
        <p><strong style={{ color:'var(--color-text)' }}>No accounts.</strong> RideCompare does not require login. No personal data is collected.</p>
        <p><strong style={{ color:'var(--color-text)' }}>Location.</strong> Your device location is accessed only when you explicitly click "Use my location". It is used only to populate the pickup field and is not stored or transmitted.</p>
        <p><strong style={{ color:'var(--color-text)' }}>Local storage.</strong> An anonymous session identifier and your theme preference are stored in your browser's localStorage only. No data is sent to external servers.</p>
        <p><strong style={{ color:'var(--color-text)' }}>Search history.</strong> Comparison searches are stored in a local SQLite database on the server you run. No data is sent to third parties.</p>
        <p><strong style={{ color:'var(--color-text)' }}>No tracking.</strong> RideCompare does not use analytics or advertising trackers unless you explicitly consent via the cookie notice.</p>
        <p className="text-xs pt-2" style={{ color:'var(--color-text-faint)' }}>Last updated: December 2024</p>
      </div>
    </div>
  );
}

export function DisclaimerPage() {
  return (
    <div className="container py-10 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6" style={{ color:'var(--color-text)' }}>Disclaimer</h1>
      <div className="card p-6 space-y-4 text-sm leading-relaxed" style={{ color:'var(--color-text-muted)' }}>
        <p className="font-semibold text-base" style={{ color:'var(--color-warning)' }}>Prices are estimates and may differ from the actual fare in each app.</p>
        <p>RideCompare computes fare estimates using publicly available rate card information. These estimates are provided for comparison purposes only and do not guarantee the fare you will be charged.</p>
        <p>Actual fares depend on live traffic conditions, toll charges, driver availability, real-time surge pricing logic implemented by each service, and other factors outside RideCompare's control.</p>
        <p><strong style={{ color:'var(--color-text)' }}>No affiliation.</strong> RideCompare is an independent tool and is not affiliated with, sponsored by, or endorsed by Ola, Uber, Namma Yatri, or any other ride-hailing service. Service names are used for identification purposes only.</p>
        <p className="text-xs pt-2" style={{ color:'var(--color-text-faint)' }}>Last updated: December 2024</p>
      </div>
    </div>
  );
}
