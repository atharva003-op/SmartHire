export function Card({ children, className = '', hover = false }) {
  return (
    <div
      className={`rounded-xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-800 shadow-sm ${
        hover ? 'transition-all duration-200 hover:border-purple-500/40 hover:shadow-md hover:shadow-purple-500/5' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
