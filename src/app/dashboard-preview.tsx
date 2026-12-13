'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  IconArrowUpRight,
  IconBox,
  IconBell,
  IconChartBar,
  IconCode,
  IconClipboardText,
  IconCommand,
  IconLayoutKanban,
  IconLayoutSidebar,
  IconMessage,
  IconPalette,
  IconSettings,
  IconSparkles,
  IconUsers
} from '@tabler/icons-react';
import { useThemeConfig } from '@/components/themes/active-theme';
import { THEMES } from '@/components/themes/theme.config';
import { AreaGraph } from '@/features/overview/components/area-graph';
import { OverviewSummary } from '@/features/overview/components/overview-summary';
import { ChannelsTile } from '@/features/overview/components/overview-tiles';
import { PieGraph } from '@/features/overview/components/pie-graph';
import { SalesList } from '@/features/overview/components/widgets';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import styles from './dashboard-preview.module.css';

const destinations = [
  [IconChartBar, 'Dashboard', 'overview'],
  [IconBox, 'Product', 'product'],
  [IconUsers, 'Users', 'users'],
  [IconLayoutKanban, 'Kanban', 'kanban'],
  [IconMessage, 'Chat', 'chat'],
  [IconSparkles, 'AI Chat', 'ai-chat'],
  [IconClipboardText, 'Forms', 'forms/basic'],
  [IconCode, 'React Query', 'react-query'],
  [IconBell, 'Notifications', 'notifications'],
  [IconSettings, 'Settings', 'settings']
] as const;

// Only mount charts that fit. A hidden Recharts container measures zero pixels.
function subscribeToLayout(update: () => void) {
  const queries = [
    window.matchMedia('(min-width: 680px)'),
    window.matchMedia('(min-width: 960px)')
  ];
  queries.forEach((q) => q.addEventListener('change', update));
  return () => queries.forEach((q) => q.removeEventListener('change', update));
}
function layout() {
  return window.matchMedia('(min-width: 960px)').matches
    ? 'wide'
    : window.matchMedia('(min-width: 680px)').matches
      ? 'medium'
      : 'compact';
}

export function DashboardPreview() {
  const { activeTheme } = useThemeConfig();
  const size = useSyncExternalStore(subscribeToLayout, layout, () => 'compact');
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    // Start the chart drawing on first entry, even when the page opens below the hero.
    if (
      !window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.16) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={frame}
      className={styles.frame}
      data-visible={visible}
      aria-label='Dashboard preview'
      role='region'
    >
      <div className={styles.browser}>
        <span aria-hidden>● ● ●</span>
        <Link href='/dashboard/overview'>
          /dashboard/overview <IconArrowUpRight size={14} />
        </Link>
      </div>
      <div className={styles.window}>
        <aside className={styles.sidebar}>
          <div className={styles.brand}>
            <IconCommand size={32} /> Shadcn Dashboard
          </div>
          <div className={styles.caption}>Overview</div>
          {destinations.map(([Icon, label, path]) => (
            <Link key={path} href={'/dashboard/' + path}>
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </aside>
        <div className={styles.canvas}>
          <div className={styles.toolbar}>
            <IconLayoutSidebar size={16} /> Dashboard <span>/</span> Overview
            <span className={styles.theme}>
              <IconPalette size={16} />
              {THEMES.find((t) => t.value === activeTheme)?.name}
            </span>
          </div>
          <div className={styles.body}>
            <div className={styles.welcome}>Welcome back</div>
            <div className={styles.subtitle}>Here’s how your business is doing.</div>
            <div className={styles.charts}>
              {visible && (
                <>
                  {size === 'compact' ? (
                    <div>
                      <AreaGraph />
                    </div>
                  ) : (
                    <OverviewSummary revenue={<AreaGraph />} />
                  )}
                  {size === 'wide' && (
                    <div className={styles.lower}>
                      <ChannelsTile className='col-span-2' />
                      <PieGraph />
                      <Card>
                        <CardHeader>
                          <CardTitle>Recent sales</CardTitle>
                          <CardDescription>265 sales this month</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <SalesList limit={4} />
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
