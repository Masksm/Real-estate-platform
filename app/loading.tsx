export default function Loading() {
  return <main className="route-loading" role="status" aria-live="polite">
    <div className="route-loading-card">
      <span className="route-loading-mark">A</span>
      <span className="route-loading-spinner" aria-hidden="true" />
      <strong>Preparing your next view</strong>
      <span>Loading Aurelia Estates…</span>
    </div>
  </main>;
}
