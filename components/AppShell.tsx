'use client';

import Sidebar from '@/components/Sidebar';
import MainContent from '@/components/MainContent';
import { usePathname } from 'next/navigation';
import ThemeToggle from '@/components/ThemeToggle';

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isMarketingPage =
    pathname === '/' || pathname === '/about' || pathname === '/privacy' || pathname === '/terms';
  const hasAuthScaffold = pathname === '/login' || pathname === '/register';
  const sidebarWidth = '16rem';

  if (isMarketingPage) {
    return <div className="marketing-ui min-h-screen bg-background text-foreground">{children}</div>;
  }

  if (hasAuthScaffold || pathname.startsWith('/forgot-password')) {
    return (
      <div className="app-ui min-h-dvh! bg-background text-foreground">
        <div className={`right-4 top-4 z-50 ${hasAuthScaffold ? 'absolute lg:fixed' : 'fixed'}`}>
          <ThemeToggle surface={hasAuthScaffold ? 'nav' : 'default'} />
        </div>
        <MainContent sidebarCollapsed={false}>{children}</MainContent>
      </div>
    );
  }

  return (
    <div
      className="app-ui min-h-screen bg-background text-foreground"
      style={{ ['--sidebar-width' as string]: sidebarWidth }}
    >
      <Sidebar />
      <div className="lg:pl-[var(--sidebar-width)]">
        <MainContent sidebarCollapsed={false}>
          {children}
        </MainContent>
      </div>
    </div>
  );
}
