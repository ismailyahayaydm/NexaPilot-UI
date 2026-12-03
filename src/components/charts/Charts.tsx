import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency, formatNumber } from '../../utils/format';

interface RevenuePoint {
  label: string;
  revenue: number;
  mrr: number;
  expenses: number;
}

export function RevenueChart({
  data,
  currency = 'USD',
  height = 280,
}: {
  data: RevenuePoint[];
  currency?: 'USD' | 'EUR' | 'GBP';
  height?: number;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#F1F5F9';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="npRevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="npMrrFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.16} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            stroke={axisColor}
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke={axisColor}
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
              borderColor: isDark ? '#1E293B' : '#E2E8F0',
              borderRadius: '0.5rem',
              fontSize: '12px',
              color: isDark ? '#F8FAFC' : '#0F172A',
            }}
            formatter={(value: unknown, name: unknown) => [
              formatCurrency(Number(value), currency),
              name === 'revenue' ? 'Gross Revenue' : 'MRR',
            ]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#2563EB"
            strokeWidth={2}
            fill="url(#npRevFill)"
          />
          <Area
            type="monotone"
            dataKey="mrr"
            stroke="#10B981"
            strokeWidth={2}
            fill="url(#npMrrFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface UserGrowthPoint {
  month: string;
  newUsers: number;
  activeUsers: number;
}

export function UserGrowthChart({
  data,
  height = 280,
}: {
  data: UserGrowthPoint[];
  height?: number;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#F1F5F9';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="month"
            stroke={axisColor}
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke={axisColor}
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
              borderColor: isDark ? '#1E293B' : '#E2E8F0',
              borderRadius: '0.5rem',
              fontSize: '12px',
              color: isDark ? '#F8FAFC' : '#0F172A',
            }}
            formatter={(value: unknown, name: unknown) => [
              formatNumber(Number(value)),
              name === 'activeUsers' ? 'Active Users' : 'New Signups',
            ]}
          />
          <Bar
            dataKey="activeUsers"
            fill={isDark ? '#3B82F6' : '#2563EB'}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="newUsers"
            fill={isDark ? '#64748B' : '#CBD5E1'}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActivityLineChart({
  data,
  height = 260,
}: {
  data: { label: string; sessions: number; conversions: number }[];
  height?: number;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#F1F5F9';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            stroke={axisColor}
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke={axisColor}
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
              borderColor: isDark ? '#1E293B' : '#E2E8F0',
              borderRadius: '0.5rem',
              fontSize: '12px',
              color: isDark ? '#F8FAFC' : '#0F172A',
            }}
          />
          <Line
            type="monotone"
            dataKey="sessions"
            stroke="#2563EB"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="conversions"
            stroke="#059669"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
