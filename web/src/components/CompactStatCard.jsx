import { Link } from 'react-router-dom';

export default function CompactStatCard({
  title,
  value,
  subValue,
  trend,
  icon,
  iconBg = 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
  valueColor = 'text-slate-900',
  to,
  onClick,
}) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-1.5 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-tight leading-tight line-clamp-2">
            {title}
          </p>
          <div className={`text-base sm:text-2xl font-extrabold mt-1 leading-tight truncate ${valueColor}`}>
            {value ?? 0}
          </div>
        </div>
        <div
          className={`w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 transition-colors ${iconBg}`}
        >
          {icon}
        </div>
      </div>
      {(subValue || trend) && (
        <div className="mt-1.5 pt-1 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] sm:text-xs">
          {subValue && <span className="text-slate-400 truncate">{subValue}</span>}
          {trend && (
            <span className="font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full shrink-0">
              {trend} ↑
            </span>
          )}
        </div>
      )}
    </>
  );

  const cardClass =
    'group bg-white rounded-xl sm:rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 p-2.5 sm:p-4 border border-slate-100 cursor-pointer block text-left w-full';

  if (to) {
    return (
      <Link to={to} className={cardClass}>
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cardClass}>
        {inner}
      </button>
    );
  }

  return <div className={cardClass}>{inner}</div>;
}
