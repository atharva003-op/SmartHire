export function ProgressBar({ value = 0, label, color = 'gradient' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const barColors = {
    gradient: 'bg-gradient-to-r from-purple-500 to-cyan-400',
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
  };

  return (
    <div>
      {label && (
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-slate-600 dark:text-slate-300 font-medium">{label}</span>
          <span className="font-semibold text-slate-900 dark:text-white">{clamped}%</span>
        </div>
      )}
      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColors[color]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
