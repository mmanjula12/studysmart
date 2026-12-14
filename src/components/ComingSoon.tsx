/** Temporary stand-in for screens built in later milestones. */
export function ComingSoon({ milestone, children }: { milestone: number; children: React.ReactNode }) {
  return (
    <div className="card">
      <p className="muted" style={{ fontWeight: 800, fontSize: 13, marginBottom: 4 }}>
        Coming in milestone {milestone}
      </p>
      <p>{children}</p>
    </div>
  );
}
