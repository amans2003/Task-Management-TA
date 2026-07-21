/**
 * Decorative brand panel shown beside the auth forms on large screens.
 *
 * A deep slate canvas with a subtle dotted grid, the product mark, a short
 * value proposition, and three feature highlights - the "left rail" pattern
 * used by Linear, Vercel, and other premium SaaS sign-in screens. Purely
 * presentational.
 */
import { CheckSquare, ShieldCheck, Users, Zap } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    description: 'Team Leads assign and track; members focus on their work.',
  },
  {
    icon: Zap,
    title: 'Fast by design',
    description: 'Filter, search, and update status without leaving the board.',
  },
  {
    icon: Users,
    title: 'Built for teams',
    description: 'Keep everyone aligned with a single source of truth.',
  },
];

export function AuthBrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-slate-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
      {/* Subtle dotted grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgb(148 163 184) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
        aria-hidden
      />
      {/* Soft glow accent */}
      <div
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"
        aria-hidden
      />

      {/* Brand */}
      <div className="relative flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-900">
          <CheckSquare className="h-5 w-5" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-white">
          TaskFlow
        </span>
      </div>

      {/* Value prop + highlights */}
      <div className="relative">
        <h2 className="max-w-sm text-2xl font-semibold leading-tight tracking-tight text-white">
          The calm way to manage your team&apos;s work.
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
          Assign tasks, set priorities, and watch progress move from pending to
          done — all in one clean, focused workspace.
        </p>

        <ul className="mt-10 space-y-5">
          {HIGHLIGHTS.map((item) => (
            <li key={item.title} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-indigo-300">
                <item.icon className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="text-sm font-medium text-white">{item.title}</p>
                <p className="mt-0.5 text-sm text-slate-400">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer */}
      <p className="relative text-xs text-slate-500">
        © {new Date().getFullYear()} TaskFlow. Crafted for teams that ship.
      </p>
    </div>
  );
}
