import React from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { useDashboardStore } from '../store/useDashboardStore';
import { cn } from '../lib/utils';

// Chart sample data matching the exact curve and peaks of the screenshot
const chartData = [
  { month: 'Jan', desktop: 110, mobile: 50 },
  { month: 'Feb', desktop: 260, mobile: 90 },
  { month: 'Mar', desktop: 160, mobile: 70 },
  { month: 'Apr', desktop: 200, mobile: 110 },
  { month: 'May', desktop: 170, mobile: 80 },
  { month: 'Jun', desktop: 320, mobile: 120 },
  { month: 'Jul', desktop: 200, mobile: 85 },
  { month: 'Aug', desktop: 440, mobile: 160 },
  { month: 'Sep', desktop: 290, mobile: 120 },
  { month: 'Oct', desktop: 250, mobile: 100 },
  { month: 'Nov', desktop: 390, mobile: 150 },
  { month: 'Dec', desktop: 120, mobile: 60 },
];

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
    avatarBg: 'bg-neutral-800 border-neutral-700',
    avatarImg: '🐧',
  },
  {
    name: 'Jackson Lee',
    email: 'jackson.lee@email.com',
    amount: '+$39.00',
    avatarBg: 'bg-amber-950/80 border-amber-800/60',
    avatarImg: '🐱',
  },
  {
    name: 'Isabella Nguyen',
    email: 'isabella.nguyen@email.com',
    amount: '+$299.00',
    avatarBg: 'bg-cyan-950/80 border-cyan-800/60',
    avatarImg: '🐧',
  },
  {
    name: 'William Kim',
    email: 'will@email.com',
    amount: '+$99.00',
    avatarBg: 'bg-rose-950/80 border-rose-800/60',
    avatarImg: '👩',
  },
  {
    name: 'Sofia Davis',
    email: 'sofia.davis@email.com',
    amount: '+$39.00',
    avatarBg: 'bg-pink-950/80 border-pink-800/60',
    avatarImg: '👤',
  },
];

export const OverviewPage: React.FC = () => {
  const { visualModel } = useDashboardStore();
  const isModelB = visualModel === 'model-b';
  const isModelC = visualModel === 'model-c';

  const cardBaseClass = cn(
    'transition-all duration-150',
    isModelC
      ? 'rounded-2xl bg-neutral-900/60 backdrop-blur-md border border-neutral-800/80 p-6 shadow-xl shadow-black/30'
      : isModelB
      ? 'rounded-lg bg-neutral-900/90 border border-neutral-800 p-3.5 shadow-sm'
      : 'rounded-xl bg-neutral-900/40 border border-neutral-800/80 p-5 shadow-sm'
  );

  return (
    <div className={cn('space-y-6', isModelB && 'space-y-4')}>
      {/* Welcome Header */}
      <div>
        <h1
          className={cn(
            'font-bold text-neutral-100 tracking-tight flex items-center gap-2',
            isModelB ? 'text-xl' : 'text-2xl'
          )}
        >
          Hi, Welcome back <span>👋</span>
        </h1>
      </div>

      {/* 4 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Revenue */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              Total Revenue
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-300 bg-neutral-800/80 px-2 py-0.5 rounded-md border border-neutral-700/60">
              <span className="text-[10px]">↗</span>
              <span>+12.5%</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            $1,250.00
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-neutral-300 font-normal">
              <span>Trending up this month</span>
              <ArrowUpRight className="w-3 h-3 text-neutral-400" />
            </div>
            <div className="text-neutral-500">Visitors for the last 6 months</div>
          </div>
        </div>

        {/* KPI 2: New Customers */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              New Customers
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-300 bg-neutral-800/80 px-2 py-0.5 rounded-md border border-neutral-700/60">
              <span className="text-[10px]">↘</span>
              <span>-20%</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            1,234
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-neutral-300 font-normal">
              <span>Down 20% this period</span>
              <ArrowDownRight className="w-3 h-3 text-neutral-400" />
            </div>
            <div className="text-neutral-500">Acquisition needs attention</div>
          </div>
        </div>

        {/* KPI 3: Active Accounts */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              Active Accounts
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-300 bg-neutral-800/80 px-2 py-0.5 rounded-md border border-neutral-700/60">
              <span className="text-[10px]">↗</span>
              <span>+12.5%</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            45,678
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-neutral-300 font-normal">
              <span>Strong user retention</span>
              <ArrowUpRight className="w-3 h-3 text-neutral-400" />
            </div>
            <div className="text-neutral-500">Engagement exceed targets</div>
          </div>
        </div>

        {/* KPI 4: Growth Rate */}
        <div className={cardBaseClass}>
          <div className="flex items-center justify-between text-neutral-400">
            <span className={cn('font-normal', isModelB ? 'text-[11px]' : 'text-xs')}>
              Growth Rate
            </span>
            <div className="flex items-center gap-1 text-[11px] font-medium text-neutral-300 bg-neutral-800/80 px-2 py-0.5 rounded-md border border-neutral-700/60">
              <span className="text-[10px]">↗</span>
              <span>+4.5%</span>
            </div>
          </div>
          <div
            className={cn(
              'font-bold text-white tracking-tight mt-2.5',
              isModelB ? 'text-2xl font-mono' : 'text-3xl'
            )}
          >
            4.5%
          </div>
          <div className="mt-3.5 text-[11px] space-y-0.5">
            <div className="flex items-center gap-1 text-neutral-300 font-normal">
              <span>Steady performance increase</span>
              <ArrowUpRight className="w-3 h-3 text-neutral-400" />
            </div>
            <div className="text-neutral-500">Meets growth projections</div>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Dotted Area Chart (Left) & Recent Sales (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Dotted Area Chart (7 cols on large screens) */}
        <div className={cn(cardBaseClass, 'lg:col-span-7 flex flex-col')}>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-neutral-100">
                Dotted Area Chart
              </h2>
              <div className="flex items-center gap-1 text-[10px] font-medium text-neutral-300 bg-neutral-800/80 px-1.5 py-0.5 rounded border border-neutral-700/60">
                <span className="text-[9px]">↘</span>
                <span>-5.2%</span>
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Showing total visitors for the last 6 months
            </p>
          </div>

          {/* Dotted Curves Chart */}
          <div className="w-full h-[320px] mt-4 relative flex items-center justify-center">
            {/* Native SVG Dotted Curves matching screenshot with pixel perfection */}
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 650 280"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="blueGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="amberGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Blue Area fill */}
              <path
                d="M 20,280 L 20,260 C 50,230 70,120 100,120 C 130,120 160,220 190,220 C 220,220 240,160 270,160 C 300,160 320,250 350,250 C 380,250 400,90 430,90 C 460,90 490,220 520,220 C 550,220 570,130 600,130 C 620,130 635,240 650,270 L 650,280 Z"
                fill="url(#blueGlow)"
              />

              {/* Blue Dotted Curve */}
              <path
                d="M 20,260 C 50,230 70,120 100,120 C 130,120 160,220 190,220 C 220,220 240,160 270,160 C 300,160 320,250 350,250 C 380,250 400,90 430,90 C 460,90 490,220 520,220 C 550,220 570,130 600,130 C 620,130 635,240 650,270"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />

              {/* Amber Area fill */}
              <path
                d="M 20,280 L 20,275 C 50,270 70,250 100,250 C 130,250 160,265 190,265 C 220,265 240,240 270,240 C 300,240 320,270 350,270 C 380,270 400,220 430,220 C 460,220 490,265 520,265 C 550,265 570,230 600,230 C 620,230 635,260 650,275 L 650,280 Z"
                fill="url(#amberGlow)"
              />

              {/* Amber Dotted Curve */}
              <path
                d="M 20,275 C 50,270 70,250 100,250 C 130,250 160,265 190,265 C 220,265 240,240 270,240 C 300,240 320,270 350,270 C 380,270 400,220 430,220 C 460,220 490,265 520,265 C 550,265 570,230 600,230 C 620,230 635,260 650,275"
                fill="none"
                stroke="#fb923c"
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
            <h2 className="text-sm font-semibold text-neutral-100">
              Recent Sales
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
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
                      'w-9 h-9 rounded-full flex items-center justify-center text-sm border shadow-sm shrink-0',
                      sale.avatarBg
                    )}
                  >
                    {sale.avatarImg}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-neutral-100 truncate">
                      {sale.name}
                    </div>
                    <div className="text-[11px] text-neutral-500 truncate">
                      {sale.email}
                    </div>
                  </div>
                </div>
                <div
                  className={cn(
                    'font-medium text-neutral-100 shrink-0 text-xs',
                    isModelB && 'font-mono'
                  )}
                >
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
