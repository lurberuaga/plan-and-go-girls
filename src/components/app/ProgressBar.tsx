export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="flex justify-between text-caption-10 font-semibold"><span>{label}</span><span>{value}%</span></div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-primary-250" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${Math.max(4, value)}%` }} />
      </div>
    </div>
  );
}
