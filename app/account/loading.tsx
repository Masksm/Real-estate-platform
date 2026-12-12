export default function AccountLoading() {
  return <main className="route-loading customer-route-loading" role="status" aria-live="polite">
    <div className="route-loading-card">
      <span className="route-loading-mark">A</span>
      <span className="route-loading-spinner" aria-hidden="true" />
      <strong>Loading your property space</strong>
      <span>Getting your account ready…</span>
    </div>
  </main>;
}
