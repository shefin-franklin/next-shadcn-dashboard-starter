'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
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

export function DashboardPreview({ host }: { host: string }) {
  const { activeTheme } = useThemeConfig();
  const stage = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const charts = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    // Observe the stationary stage so scaling the frame cannot delay its own entrance.
    if (
      !window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const id = requestAnimationFrame(() => {
        setEntered(true);
        setVisible(true);
      });
      return () => cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (entry.target === stage.current) setEntered(true);
        else setVisible(true);
        observer.unobserve(entry.target);
      }
    });
    observer.observe(stage.current!);
    observer.observe(charts.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={stage}
      className={styles.stage}
      data-entered={entered}
      aria-label='Dashboard preview'
      role='region'
    >
      <div className={styles.frame}>
        <div className={styles.browser}>
          <span aria-hidden>● ● ●</span>
          <Link href='/dashboard/overview'>
            <span>{host}/dashboard/overview</span>
          </Link>
        </div>
        <div className={styles.viewport}>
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
                <div ref={charts} className={styles.charts} data-visible={visible}>
                  {visible && (
                    <>
                      <OverviewSummary revenue={<AreaGraph />} />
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
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
