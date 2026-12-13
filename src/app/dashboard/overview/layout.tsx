import PageContainer from '@/components/layout/page-container';
import {
  ActivityTile,
  ChannelsTile,
  TopProductsTile
} from '@/features/overview/components/overview-tiles';
import { OverviewSummary } from '@/features/overview/components/overview-summary';
import React from 'react';

export default async function OverViewLayout({
  sales,
  pie_stats,
  bar_stats,
  area_stats
}: {
  sales: React.ReactNode;
  pie_stats: React.ReactNode;
  bar_stats: React.ReactNode;
  area_stats: React.ReactNode;
}) {
  return (
    <PageContainer>
      <div className='flex flex-1 flex-col gap-4'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Business overview</h2>
          <p className='text-muted-foreground text-sm'>
            Track revenue, customers and quarterly progress.
          </p>
        </div>

        <OverviewSummary revenue={area_stats} />
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4'>
          <ChannelsTile className='md:col-span-2' />
          <div>{pie_stats}</div>
          <div>{sales}</div>

          <div className='md:col-span-2'>{bar_stats}</div>
          <ActivityTile />
          <TopProductsTile />
        </div>
      </div>
    </PageContainer>
  );
}
