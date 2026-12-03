import React, { useMemo, useState } from 'react';
import { Download, TrendingUp } from 'lucide-react';
import {
  ActivityLineChart,
  RevenueChart,
  UserGrowthChart,
} from '../../components/charts/Charts';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DatePicker,
  ProgressBar,
  Tabs,
} from '../../components/ui';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import {
  DEMO_CONVERSION_FUNNEL,
  DEMO_REVENUE_SERIES,
  DEMO_USER_GROWTH,
} from '../../data/demoData';
import { exportToCsv, formatCurrency, formatNumber } from '../../utils/format';

const ACTIVITY_SERIES: Record<
  '7D' | '30D' | '90D' | 'YTD',
  { label: string; sessions: number; conversions: number }[]
> = {
  '7D': [
    { label: 'Mon', sessions: 1420, conversions: 64 },
    { label: 'Tue', sessions: 1680, conversions: 78 },
    { label: 'Wed', sessions: 1890, conversions: 92 },
    { label: 'Thu', sessions: 1740, conversions: 81 },
    { label: 'Fri', sessions: 2050, conversions: 104 },
    { label: 'Sat', sessions: 1210, conversions: 52 },
    { label: 'Sun', sessions: 1340, conversions: 59 },
  ],
  '30D': [
    { label: 'Wk 1', sessions: 8400, conversions: 380 },
    { label: 'Wk 2', sessions: 9200, conversions: 425 },
    { label: 'Wk 3', sessions: 10450, conversions: 492 },
    { label: 'Wk 4', sessions: 11800, conversions: 548 },
  ],
  '90D': [
    { label: 'Oct', sessions: 31200, conversions: 1420 },
    { label: 'Nov', sessions: 35800, conversions: 1690 },
    { label: 'Dec', sessions: 39850, conversions: 1845 },
  ],
  YTD: [
    { label: 'Q1', sessions: 74000, conversions: 3120 },
    { label: 'Q2', sessions: 88500, conversions: 3890 },
    { label: 'Q3', sessions: 99200, conversions: 4410 },
    { label: 'Q4', sessions: 114600, conversions: 5180 },
  ],
};

export function AnalyticsPage() {
  const { settings } = useAppData();
  const { toast } = useToast();
  const [range, setRange] = useState<'7D' | '30D' | '90D' | 'YTD'>('30D');
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-12-03');

  const revenueData = useMemo(() => {
    if (range === '7D') return DEMO_REVENUE_SERIES['7D'];
    if (range === '30D') return DEMO_REVENUE_SERIES['30D'];
    return DEMO_REVENUE_SERIES['12M'];
  }, [range]);

  const summaryMetrics = useMemo(() => {
    const multiplier =
      range === '7D' ? 0.25 : range === '30D' ? 1 : range === '90D' ? 2.8 : 9.4;
    return [
      {
        label: 'Net Revenue',
        value: formatCurrency(Math.round(141250 * multiplier), settings.currency),
        delta: '+16.8%',
      },
      {
        label: 'Trial-to-Paid Rate',
        value: range === '7D' ? '41.8%' : range === '30D' ? '40.3%' : '39.6%',
        delta: '+2.4%',
      },
      {
        label: 'Daily Active Teams',
        value: formatNumber(Math.round(1840 * (multiplier > 1 ? 1.15 : 1))),
        delta: '+12.1%',
      },
      {
        label: 'Avg. Revenue Per Account',
        value: formatCurrency(318, settings.currency),
        delta: '+5.9%',
      },
    ];
  }, [range, settings.currency]);

  const handleExport = () => {
    exportToCsv(
      `nexapilot-analytics-${range.toLowerCase()}.csv`,
      ACTIVITY_SERIES[range].map((item) => ({
        Range: range,
        Start_Date: startDate,
        End_Date: endDate,
        Period: item.label,
        Sessions: item.sessions,
        Conversions: item.conversions,
      }))
    );
    toast({
      title: 'Analytics CSV exported',
      description: `Exported ${range} dataset (${startDate} to ${endDate}).`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Analytics & Funnel Metrics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Analyze revenue velocity, customer expansion, user activity, and conversion funnels.
          </p>
        </div>

        <Button
          variant="outline"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={handleExport}
        >
          Export CSV Report
        </Button>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            tabs={[
              { id: '7D', label: 'Last 7 Days' },
              { id: '30D', label: 'Last 30 Days' },
              { id: '90D', label: 'Last 90 Days' },
              { id: 'YTD', label: 'Year to Date' },
            ]}
            activeTab={range}
            onChange={(val) => setRange(val as '7D' | '30D' | '90D' | 'YTD')}
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <DatePicker
              value={startDate}
              max={endDate}
              onChange={(val) => {
                setStartDate(val);
                if (val > endDate) setEndDate(val);
              }}
              className="sm:w-44"
            />
            <span className="hidden sm:inline text-xs text-slate-400">to</span>
            <DatePicker
              value={endDate}
              min={startDate}
              onChange={(val) => {
                setEndDate(val);
                if (val < startDate) setStartDate(val);
              }}
              className="sm:w-44"
            />
          </div>
        </CardContent>
      </Card>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryMetrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {m.label}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {m.delta}
                </span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {m.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Window: {startDate} – {endDate}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Revenue Analytics ({range})</CardTitle>
              <CardDescription>
                Gross revenue vs. monthly recurring revenue trend
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <RevenueChart
              data={revenueData}
              currency={settings.currency}
              height={290}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Customer Growth</CardTitle>
              <CardDescription>Active accounts vs. monthly acquisitions</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <UserGrowthChart data={DEMO_USER_GROWTH} height={290} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>User Activity & Conversions</CardTitle>
              <CardDescription>
                Workspace sessions compared against qualified trial conversions
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ActivityLineChart data={ACTIVITY_SERIES[range]} height={260} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Conversion Funnel</CardTitle>
              <CardDescription>
                End-to-end onboarding progression rates
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {DEMO_CONVERSION_FUNNEL.map((step) => (
              <div key={step.stage} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {step.stage}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {formatNumber(step.count)} ({step.rate}%)
                  </span>
                </div>
                <ProgressBar value={step.rate} max={100} tone="accent" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
