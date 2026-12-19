// Anneau de progression du score (sur 100).
export default function ScoreRing({ value, size = 90 }: { value: number; size?: number }) {
  const r = size / 2 - 8, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} role="img" aria-label={`Score ${value} sur 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e8f1fd" strokeWidth="8" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#4a9df0" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${(c * value) / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="50%" textAnchor="middle" dy=".35em" fontSize={size / 3.4} fontWeight="700" fill="#14213d">{value}</text>
    </svg>
  );
}
