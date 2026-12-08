import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accent = 'teal', // 'teal' | 'amber' | 'sky' | 'rose'
  progress, // optional 0..100 for animated progress bar
  circularProgress, // optional 0..100 for circular ring
}) {
  const accentMap = {
    teal: {
      iconBg: 'bg-teal-50 text-teal-700 ring-teal-600/15',
      bar: 'from-teal-600 to-emerald-500',
      stroke: '#0D9488',
      badge: 'bg-emerald-50 text-emerald-700',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-700 ring-amber-500/20',
      bar: 'from-amber-500 to-orange-500',
      stroke: '#F59E0B',
      badge: 'bg-amber-50 text-amber-700',
    },
    sky: {
      iconBg: 'bg-sky-50 text-sky-700 ring-sky-500/20',
      bar: 'from-sky-500 to-teal-500',
      stroke: '#0284C7',
      badge: 'bg-sky-50 text-sky-700',
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-700 ring-rose-500/20',
      bar: 'from-rose-500 to-amber-500',
      stroke: '#E11D48',
      badge: 'bg-rose-50 text-rose-700',
    },
  };

  const theme = accentMap[accent] || accentMap.teal;

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    typeof circularProgress === 'number'
      ? circumference - (circularProgress / 100) * circumference
      : 0;

  return (
    <div className="card-elevated p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
              {value}
            </span>
            {trend && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${theme.badge}`}
              >
                {trend}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>

        {typeof circularProgress === 'number' ? (
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
            <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke="#E7E5E4"
                strokeWidth="5"
              />
              <circle
                cx="28"
                cy="28"
                r={radius}
                fill="none"
                stroke={theme.stroke}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <span className="absolute text-[11px] font-bold text-slate-800">
              {circularProgress}%
            </span>
          </div>
        ) : (
          Icon && (
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ${theme.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          )
        )}
      </div>

      {typeof progress === 'number' && (
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
            <div
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              className={`h-full rounded-full bg-gradient-to-r ${theme.bar} transition-all duration-700 ease-out`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
