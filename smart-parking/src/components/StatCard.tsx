type StatCardProps = {
  value: number;
  label: string;
  tone?: string;
};

export default function StatCard({ value, label, tone = 'blue' }: StatCardProps) {
return (
<div className={`stat-card stat-card-${tone}`}>
<span className="stat-value">{value}</span>
<span className="stat-label">{label}</span>
</div>
);
}