import React, { useMemo, useState } from 'react';
import { Check, CreditCard, RefreshCw, XCircle } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import { DEMO_SUBSCRIPTION_PLANS } from '../../data/demoData';
import { SubscriptionStatus } from '../../types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SearchInput,
  Tabs,
} from '../../components/ui';
import { formatCurrency, formatDate, formatNumber } from '../../utils/format';

export function SubscriptionsPage() {
  const { subscriptions, billingHistory, updateSubscriptionStatus, settings } =
    useAppData();
  const { toast } = useToast();

  const [cadence, setCadence] = useState<'monthly' | 'annual'>('annual');
  const [statusFilter, setStatusFilter] = useState<'All' | SubscriptionStatus>(
    'All'
  );
  const [search, setSearch] = useState('');

  const counts = useMemo(
    () => ({
      active: subscriptions.filter((s) => s.status === 'Active').length,
      trial: subscriptions.filter((s) => s.status === 'Trial').length,
      cancelled: subscriptions.filter((s) => s.status === 'Cancelled').length,
      mrr: subscriptions
        .filter((s) => s.status === 'Active')
        .reduce((sum, s) => sum + s.mrr, 0),
    }),
    [subscriptions]
  );

  const filteredSubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subscriptions.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.company.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.planName.toLowerCase().includes(q)
      );
    });
  }, [subscriptions, statusFilter, search]);

  const statusBadge = (status: SubscriptionStatus) => {
    if (status === 'Active') return <Badge variant="success">Active</Badge>;
    if (status === 'Trial') return <Badge variant="info">Trial</Badge>;
    return <Badge variant="danger">Cancelled</Badge>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          Subscription Management
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Monitor active plans, trial conversions, cancellations, and recurring billing settlements.
        </p>
      </div>

      {/* Overview Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Subscriptions
            </p>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {formatNumber(1178 + counts.active)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {counts.active} featured enterprise accounts
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Trial Subscriptions
            </p>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {counts.trial}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              14-day evaluation workspaces
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Cancelled Subscriptions
            </p>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {counts.cancelled}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Eligible for win-back outreach
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Featured Cohort MRR
            </p>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {formatCurrency(counts.mrr, settings.currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Recalculated live from active plans
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Plans */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Subscription Plans</CardTitle>
            <CardDescription>
              Commercial SaaS tiers with explicit usage quotas and SLA targets
            </CardDescription>
          </div>
          <Tabs
            tabs={[
              { id: 'monthly', label: 'Monthly Billing' },
              { id: 'annual', label: 'Annual (Save 20%)' },
            ]}
            activeTab={cadence}
            onChange={(val) => setCadence(val as 'monthly' | 'annual')}
          />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {DEMO_SUBSCRIPTION_PLANS.map((plan) => {
              const price =
                cadence === 'annual' ? plan.annualPrice : plan.monthlyPrice;
              return (
                <div
                  key={plan.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-5 dark:border-slate-800"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {plan.name}
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {plan.activeSubscribers} orgs
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {plan.audience}
                    </p>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCurrency(price, settings.currency)}
                      </span>
                      <span className="text-xs text-slate-500">
                        / month {cadence === 'annual' ? '(billed yearly)' : ''}
                      </span>
                    </div>

                    <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{plan.seatsLimit}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{plan.apiQuota}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{plan.storageLimit}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{plan.supportSla}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active & Trial Subscriptions Table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Subscriber Accounts</CardTitle>
            <CardDescription>
              Filter by lifecycle status or manage subscription state
            </CardDescription>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Tabs
              tabs={[
                { id: 'All', label: 'All', count: subscriptions.length },
                { id: 'Active', label: 'Active', count: counts.active },
                { id: 'Trial', label: 'Trial', count: counts.trial },
                { id: 'Cancelled', label: 'Cancelled', count: counts.cancelled },
              ]}
              activeTab={statusFilter}
              onChange={(val) =>
                setStatusFilter(val as 'All' | SubscriptionStatus)
              }
            />
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search company..."
              className="sm:w-52"
            />
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                <th className="px-5 py-3">Organization</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Seats</th>
                <th className="px-4 py-3 text-right">MRR</th>
                <th className="px-4 py-3">Renewal</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredSubs.map((sub) => (
                <tr
                  key={sub.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {sub.company}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {sub.customerName} · {sub.customerEmail}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                    {sub.planName} ({sub.billingCycle})
                  </td>
                  <td className="px-4 py-3">{statusBadge(sub.status)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    {sub.seatsUsed}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                    {formatCurrency(sub.mrr, settings.currency)}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums text-slate-500">
                    {formatDate(sub.renewsAt)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {sub.status === 'Active' ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<XCircle className="h-3.5 w-3.5 text-red-500" />}
                        onClick={() => {
                          updateSubscriptionStatus(sub.id, 'Cancelled');
                          toast({
                            title: 'Subscription cancelled',
                            description: `${sub.company} moved to Cancelled state.`,
                            variant: 'warning',
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<RefreshCw className="h-3.5 w-3.5 text-emerald-600" />}
                        onClick={() => {
                          updateSubscriptionStatus(sub.id, 'Active');
                          toast({
                            title: 'Subscription activated',
                            description: `${sub.company} is now Active.`,
                            variant: 'success',
                          });
                        }}
                      >
                        Activate
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-slate-400" />
            <div>
              <CardTitle>Billing History</CardTitle>
              <CardDescription>
                Recent automated subscription charges and settlement references
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                <th className="px-5 py-3">Date</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {billingHistory.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 text-xs tabular-nums text-slate-500">
                    {formatDate(item.date)}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    {item.company}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {item.plan}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {item.reference}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        item.status === 'Paid'
                          ? 'success'
                          : item.status === 'Failed'
                          ? 'danger'
                          : 'neutral'
                      }
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                    {formatCurrency(item.amount, settings.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
