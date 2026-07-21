'use client';

/**
 * Primary navigation sidebar.
 *
 * Fixed rail on desktop, slide-over drawer on mobile. Shows the workspace
 * brand, role-aware navigation, and the signed-in user's profile with a sign
 * out control pinned to the bottom - the canonical B2B SaaS shell.
 */
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CheckSquare,
  LayoutGrid,
  Users,
  LogOut,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthContext';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/utils/cn';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Restrict to a role; omit to show for everyone. */
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Tasks', href: '/dashboard', icon: LayoutGrid },
  { label: 'Team', href: '/dashboard/team', icon: Users, adminOnly: true },
];

interface SidebarProps {
  /** Mobile drawer open state (ignored on desktop). */
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname.startsWith(href);

  const items = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={onClose}
        aria-hidden
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white',
          'transition-transform duration-200 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <CheckSquare className="h-[18px] w-[18px]" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight text-slate-900">
                TaskFlow
              </p>
              <p className="text-[11px] text-slate-400">Workspace</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <item.icon
                  className={cn(
                    'h-[18px] w-[18px] transition-colors',
                    active ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600'
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        {user && (
          <div className="border-t border-slate-100 p-3">
            <div className="flex items-center gap-3 rounded-lg px-2 py-2">
              <Avatar name={user.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {isAdmin ? 'Team Lead' : 'Team Member'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <LogOut className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
