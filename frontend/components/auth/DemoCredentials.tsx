'use client';

/**
 * A compact helper on the login screen listing the seeded demo accounts.
 * Clicking one prefills the form — handy for reviewers evaluating the RBAC
 * behaviour without typing credentials.
 */
import { Shield, User, ArrowUpRight } from 'lucide-react';

interface DemoAccount {
  role: 'Team Lead' | 'Team Member';
  email: string;
  password: string;
  icon: typeof Shield;
}

const ACCOUNTS: DemoAccount[] = [
  { role: 'Team Lead', email: 'admin@techalphenic.com', password: 'Admin123', icon: Shield },
  { role: 'Team Member', email: 'sarah@techalphenic.com', password: 'Member123', icon: User },
];

interface DemoCredentialsProps {
  onSelect: (email: string, password: string) => void;
}

export function DemoCredentials({ onSelect }: DemoCredentialsProps) {
  return (
    <div className="mt-6">
      <div className="mb-2.5 flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Try a demo account
        </span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-2">
        {ACCOUNTS.map((acc) => (
          <button
            key={acc.email}
            type="button"
            onClick={() => onSelect(acc.email, acc.password)}
            className="group flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left shadow-sm transition-all hover:border-slate-300 hover:shadow-card"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors group-hover:bg-slate-900 group-hover:text-white">
              <acc.icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-slate-800">
                {acc.role}
              </span>
              <span className="block truncate text-xs text-slate-400">
                {acc.email}
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-slate-600" />
          </button>
        ))}
      </div>
    </div>
  );
}
