/**
 * Dashboard layout. Everything under /dashboard is gated behind `AuthGuard`
 * and framed by the sidebar shell (rail on desktop, drawer on mobile).
 */
import { AuthGuard } from '@/components/layout/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}
