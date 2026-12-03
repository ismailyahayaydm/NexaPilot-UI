import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Download,
  FilePlus2,
  PackagePlus,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import { DEMO_REVENUE_SERIES, DEMO_USER_GROWTH } from '../../data/demoData';
import { RevenueChart, UserGrowthChart } from '../../components/charts/Charts';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ProgressBar,
  Tabs,
} from '../../components/ui';
import { exportToCsv, formatCurrency, formatDate, formatNumber } from '../../utils/format';

export function OverviewPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { users, subscriptions, orders, products, activities, settings } =
    useAppData();
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | '12M'>('12M');

  const activeSubs = useMemo(
    () => subscriptions.filter((s) => s.status === 'Active'),
    [subscriptions]
  );

  const totalMrr = useMemo(
    () => activeSubs.reduce((sum, s) => sum + s.mrr, 0) + 41950,
    [activeSubs]
  );

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'Completed')
        .reduce((sum, o) => sum + o.amount, 0) + 748200,
    [orders]
  );

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.revenue - a.revenue).slice(0, 4),
    [products]
  );

  const maxProductRev = topProducts[0]?.revenue || 1;

  const handleExportSummary = () => {
    exportToCsv(
      'nexapilot-overview-revenue.csv',
      DEMO_REVENUE_SERIES[timeframe].map((row) => ({
        Period: row.label,
        Gross_Revenue: row.revenue,
        MRR: row.mrr,
        Expenses: row.expenses,
      }))
    );
    toast({
      title: 'Revenue summary exported',
      description: `Downloaded ${timeframe} revenue CSV report.`,
      variant: 'success',
    });
  };

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue, settings.currency),
      delta: '+18.4%',
      context: 'vs. prior 12 months',
    },
    {
      label: 'Total Users',
      value: formatNumber(2468 + users.length),
      delta: '+14.2%',
      context: `${users.filter((u) => u.status === 'Active').length} active workspace seats`,
    },
    {
      label: 'Active Subscriptions',
      value: formatNumber(1178 + activeSubs.length),
      delta: '+9.6%',
      context: `${subscriptions.filter((s) => s.status === 'Trial').length} in active trial`,
    },
    {
      label: 'Monthly Recurring Revenue',
      value: formatCurrency(totalMrr, settings.currency),
      delta: '+21.1%',
      context: 'Net revenue retention 112%',
    },
  ];

  const statusBadgeVariant = (status: string) => {
    if (status === 'Completed') return 'success';
    if (status === 'Pending') return 'warning';
    if (status === 'Failed') return 'danger';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Executive Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Revenue performance, customer expansion, and operational activity across {settings.companyName}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={handleExportSummary}
          >
            Export Report
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<UserPlus className="h-3.5 w-3.5" />}
            onClick={() => navigate('/users?action=new')}
          >
            Add User
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<PackagePlus className="h-3.5 w-3.5" />}
            onClick={() => navigate('/products?action=new')}
          >
            Add Product
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<FilePlus2 className="h-3.5 w-3.5" />}
            onClick={() => navigate('/invoices?action=new')}
          >
            Create Invoice
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {kpi.delta}
                </span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {kpi.context}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Revenue & MRR Analytics</CardTitle>
              <CardDescription>
                Gross settled revenue compared against recurring monthly baseline
              </CardDescription>
            </div>
            <Tabs
              tabs={[
                { id: '7D', label: '7D' },
                { id: '30D', label: '30D' },
                { id: '12M', label: '12M' },
              ]}
              activeTab={timeframe}
              onChange={(id) => setTimeframe(id as '7D' | '30D' | '12M')}
            />
          </CardHeader>
          <CardContent>
            <RevenueChart
              data={DEMO_REVENUE_SERIES[timeframe]}
              currency={settings.currency}
              height={290}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>User Growth</CardTitle>
              <CardDescription>
                Monthly active accounts vs. newly provisioned workspaces
              </CardDescription>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--np-accent)] hover:underline whitespace-nowrap"
            >
              Full analytics
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            <UserGrowthChart data={DEMO_USER_GROWTH} height={290} />
          </CardContent>
        </Card>
      </div>

      {/* Transactions + Top Products + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Transactions */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Latest settled payments and pending corporate invoices
              </CardDescription>
            </div>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--np-accent)] hover:underline whitespace-nowrap"
            >
              All orders
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="px-5 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {orders.slice(0, 5).map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {order.customerCompany}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {order.customerName}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(order.date)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusBadgeVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatCurrency(order.amount, settings.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right Stack: Top Products + Recent Activity */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Top-Performing Products</CardTitle>
                <CardDescription>Cumulative revenue by catalog SKU</CardDescription>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--np-accent)] hover:underline whitespace-nowrap"
              >
                Catalog
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {topProducts.map((product) => (
                <div key={product.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {product.category} · {formatNumber(product.salesCount)} units
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                      {formatCurrency(product.revenue, settings.currency)}
                    </span>
                  </div>
                  <ProgressBar
                    value={product.revenue}
                    max={maxProductRev}
                    tone="accent"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Workspace audit events</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100 dark:divide-slate-800/80 py-1">
              {activities.slice(0, 4).map((act) => (
                <div key={act.id} className="flex items-start gap-3 py-3">
                  <Avatar name={act.actor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {act.actor}
                      </span>{' '}
                      {act.action}{' '}
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {act.target}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {act.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
