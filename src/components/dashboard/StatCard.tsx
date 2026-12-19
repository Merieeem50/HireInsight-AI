export default function StatCard({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return <div className="card stat"><span>{label}</span><b>{value}</b>{hint && <span>{hint}</span>}</div>;
}
