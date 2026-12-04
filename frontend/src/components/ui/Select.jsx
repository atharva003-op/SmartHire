export function Select({ label, error, id, children, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-lg px-3.5 py-2 text-sm bg-white dark:bg-navy-900 border ${
          error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-slate-300 dark:border-slate-700 focus:border-purple-500 focus:ring-purple-500'
        } text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 transition-colors`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
