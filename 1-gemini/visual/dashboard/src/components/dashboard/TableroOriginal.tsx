import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface RecentSaleItem {
  name: string;
  email: string;
  amount: string;
  avatarBg: string;
  avatarImg: string;
}

const recentSales: RecentSaleItem[] = [
  {
    name: 'Olivia Martin',
    email: 'olivia.martin@email.com',
    amount: '+$1,999.00',
    avatarBg: 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400',
    avatarImg: '🐧',
  },
  {
    name: 'Jackson Lee',
    email: 'jackson.lee@email.com',
    amount: '+$39.00',
    avatarBg: 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400',
    avatarImg: '🐱',
  },
  {
    name: 'Isabella Nguyen',
    email: 'isabella.nguyen@email.com',
    amount: '+$299.00',
    avatarBg: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400',
    avatarImg: '🐧',
  },
  {
    name: 'William Kim',
    email: 'will@email.com',
    amount: '+$99.00',
    avatarBg: 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400',
    avatarImg: '👩',
  },
  {
    name: 'Sofia Davis',
    email: 'sofia.davis@email.com',
    amount: '+$39.00',
    avatarBg: 'bg-pink-500/10 border-pink-500/20 text-pink-600 dark:text-pink-400',
    avatarImg: '👤',
  },
];

export const TableroOriginal: React.FC = () => {
  const cardBaseClass =
    'rounded-xl bg-surface border border-border p-5 shadow-xs transition-colors duration-150';

  return (
    <div className="space-y-6 pt-4 border-t border-border/80">
      {/* Welcome Header */}
      <div>
        <h2 className="font-bold text-2xl text-text tracking-tight flex items-center gap-2">
          <span>Hi, Welcome back</span>
          <span>👋</span>
        </h2>
      </div>

      {/* 4 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Revenue */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-normal">Total Revenue</span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-text bg-surface-2 px-2 py-0.5 rounded-md border border-border">
              <span className="text-[10px]">↗</span>
              <span>+12.5%</span>
            </div>
          </div>
          <div className="font-bold text-3xl text-text tracking-tight mt-2.5">
            $1,250.00
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-text font-normal">
              <span>Trending up this month</span>
              <ArrowUpRight className="w-3 h-3 text-text-muted" />
            </div>
            <div className="text-text-muted">Visitors for the last 6 months</div>
          </div>
        </div>

        {/* KPI 2: New Customers */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-normal">New Customers</span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-text bg-surface-2 px-2 py-0.5 rounded-md border border-border">
              <span className="text-[10px]">↘</span>
              <span>-20%</span>
            </div>
          </div>
          <div className="font-bold text-3xl text-text tracking-tight mt-2.5">
            1,234
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-text font-normal">
              <span>Down 20% this period</span>
              <span className="text-[10px] text-text-muted">↘</span>
            </div>
            <div className="text-text-muted">Acquisition needs attention</div>
          </div>
        </div>

        {/* KPI 3: Active Accounts */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-normal">Active Accounts</span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-text bg-surface-2 px-2 py-0.5 rounded-md border border-border">
              <span className="text-[10px]">↗</span>
              <span>+12.5%</span>
            </div>
          </div>
          <div className="font-bold text-3xl text-text tracking-tight mt-2.5">
            45,678
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-text font-normal">
              <span>Strong user retention</span>
              <ArrowUpRight className="w-3 h-3 text-text-muted" />
            </div>
            <div className="text-text-muted">Engagement exceed targets</div>
          </div>
        </div>

        {/* KPI 4: Growth Rate */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-normal">Growth Rate</span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-text bg-surface-2 px-2 py-0.5 rounded-md border border-border">
              <span className="text-[10px]">↗</span>
              <span>+4.5%</span>
            </div>
          </div>
          <div className="font-bold text-3xl text-text tracking-tight mt-2.5">
            4.5%
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-text font-normal">
              <span>Steady performance increase</span>
              <ArrowUpRight className="w-3 h-3 text-text-muted" />
            </div>
            <div className="text-text-muted">Meets growth projections</div>
          </div>
        </div>
      </div>

      {/* Main Charts & Recent Sales Grid (7 cols + 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Dotted Area Chart (7 cols on large screens) */}
        <div className={cn(cardBaseClass, 'lg:col-span-7 flex flex-col justify-between')}>
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text">Dotted Area Chart</h3>
              <div className="flex items-center gap-1 text-[10px] font-medium text-text bg-surface-2 px-1.5 py-0.5 rounded border border-border">
                <span className="text-[9px]">↘</span>
                <span>-5.2%</span>
              </div>
            </div>
            <p className="text-xs text-text-muted mt-1">
              Showing total visitors for the last 6 months
            </p>
          </div>

          {/* Dotted Curves Chart */}
          <div className="w-full h-[320px] mt-4 relative flex items-center justify-center">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 650 280"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="tableroBlueGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="tableroOrangeGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Blue Area fill */}
              <path
                d="M 20,280 L 20,260 C 50,230 70,120 100,120 C 130,120 160,220 190,220 C 220,220 240,160 270,160 C 300,160 320,250 350,250 C 380,250 400,90 430,90 C 460,90 490,220 520,220 C 550,220 570,130 600,130 C 620,130 635,240 650,270 L 650,280 Z"
                fill="url(#tableroBlueGlow)"
              />

              {/* Blue Dotted Curve */}
              <path
                d="M 20,260 C 50,230 70,120 100,120 C 130,120 160,220 190,220 C 220,220 240,160 270,160 C 300,160 320,250 350,250 C 380,250 400,90 430,90 C 460,90 490,220 520,220 C 550,220 570,130 600,130 C 620,130 635,240 650,270"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />

              {/* Orange Area fill */}
              <path
                d="M 20,280 L 20,275 C 50,270 70,250 100,250 C 130,250 160,265 190,265 C 220,265 240,240 270,240 C 300,240 320,270 350,270 C 380,270 400,220 430,220 C 460,220 490,265 520,265 C 550,265 570,230 600,230 C 620,230 635,260 650,275 L 650,280 Z"
                fill="url(#tableroOrangeGlow)"
              />

              {/* Orange Dotted Curve */}
              <path
                d="M 20,275 C 50,270 70,250 100,250 C 130,250 160,265 190,265 C 220,265 240,240 270,240 C 300,240 320,270 350,270 C 380,270 400,220 430,220 C 460,220 490,265 520,265 C 550,265 570,230 600,230 C 620,230 635,260 650,275"
                fill="none"
                stroke="#f97316"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Recent Sales (5 cols on large screens) */}
        <div className={cn(cardBaseClass, 'lg:col-span-5 flex flex-col justify-between')}>
          <div>
            <h3 className="text-sm font-semibold text-text">Recent Sales</h3>
            <p className="text-xs text-text-muted mt-1">
              You made 265 sales this month.
            </p>
          </div>

          <div className="my-auto py-3 space-y-4">
            {recentSales.map((sale, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center text-sm border shadow-xs shrink-0',
                      sale.avatarBg
                    )}
                  >
                    {sale.avatarImg}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-text truncate">
                      {sale.name}
                    </div>
                    <div className="text-[11px] text-text-muted truncate">
                      {sale.email}
                    </div>
                  </div>
                </div>
                <div className="font-medium text-text shrink-0 text-xs">
                  {sale.amount}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

