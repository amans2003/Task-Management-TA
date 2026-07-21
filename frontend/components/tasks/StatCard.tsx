import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  /** Icon chip color (e.g. 'text-amber-600 bg-amber-50'). */
  accent?: string;
  /** Optional share of total, rendered as a slim progress meter. */
  percent?: number;
  /** Meter fill color; pairs with `accent`. */
  meterColor?: string;
}

/**
 * A compact KPI tile for the dashboard summary row. Pure white card, soft
 * shadow, restrained iconography, and an optional progress meter — no
 * gradients. Lifts subtly on hover for a tactile feel.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  percent,
  meterColor,
}: StatCardProps) {
  return (
    <div className="group rounded-xl border border-slate-200 bg-white p-4 shadow-card transition-shadow hover:shadow-pop">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-lg transition-transform group-hover:scale-105',
            accent ?? 'bg-slate-50 text-slate-500'
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>

      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>

      {typeof percent === 'number' && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn('h-full rounded-full transition-all duration-500', meterColor ?? 'bg-slate-300')}
            style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
          />
        </div>
      )}
    </div>
  );
}
