export default function Loading() {
  return (
    <div className="pz-skeleton" role="status" aria-label="Loading">
      <div className="pz-skeleton-card">
        <div className="pz-skeleton-line short" />
        <div className="pz-skeleton-line title" />
        <div className="pz-skeleton-line" />
        <div className="pz-skeleton-line" />
        <div className="pz-skeleton-line short" />
      </div>
    </div>
  );
}
