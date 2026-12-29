import React, { useId } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR } from '@/shared/utils/format.js';

const CHART_COLORS = [
  'var(--primary)',
  'var(--accent)',
  'var(--success)',
  'var(--muted)',
  'var(--danger)',
];

function formatAxisRupees(paise) {
  const rupees = (paise || 0) / 100;
  if (rupees >= 100000) return `₹${(rupees / 100000).toFixed(1)}L`;
  if (rupees >= 1000) return `₹${(rupees / 1000).toFixed(0)}k`;
  return `₹${Math.round(rupees)}`;
}

function ChartTooltipCard({ active, payload, label, valueFormatter = formatINR }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs shadow-sm">
      {label != null && <div className="mb-1 font-semibold text-[var(--text)]">{label}</div>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey || entry.name} className="flex items-center justify-between gap-4">
            <span className="text-[var(--muted)]">{entry.name}</span>
            <span className="amount font-semibold text-[var(--text)]">
              {entry.dataKey === 'bills' || entry.dataKey === 'count'
                ? entry.value
                : valueFormatter(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SalesTrendChart({ data = [] }) {
  const gradId = useId();
  const hasAnySales = data.some((d) => (d.salesPaise || 0) > 0 || (d.bills || 0) > 0);
  if (!data.length || !hasAnySales) {
    return <p className="caption py-8 text-center">No sales recorded in this period.</p>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.28} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatAxisRupees}
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip content={<ChartTooltipCard />} />
          <Area
            type="monotone"
            dataKey="salesPaise"
            name="Sales"
            stroke="var(--primary)"
            strokeWidth={2}
            fill={`url(#${gradId})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PaymentSplitChart({ data = [] }) {
  if (!data.length) {
    return <p className="caption py-8 text-center">No payments recorded.</p>;
  }

  const formatted = data.map((row) => ({
    ...row,
    label: String(row.method || '').replace(/_/g, ' ').toUpperCase(),
  }));

  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={formatted}
              dataKey="amountPaise"
              nameKey="label"
              innerRadius={48}
              outerRadius={76}
              paddingAngle={2}
              stroke="var(--surface)"
              strokeWidth={2}
            >
              {formatted.map((entry, idx) => (
                <Cell key={entry.method} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltipCard />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2">
        {formatted.map((row, idx) => (
          <div
            key={row.method}
            className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
          >
            <span className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }}
              />
              <span className="font-medium">{row.label}</span>
            </span>
            <span className="amount">{formatINR(row.amountPaise)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StockHealthChart({ data = [] }) {
  const total = data.reduce((sum, d) => sum + (d.count || 0), 0);
  if (!data.length || total === 0) {
    return <p className="caption py-8 text-center">No inventory variants tracked yet.</p>;
  }

  const colorFor = (status) => {
    if (status === 'Healthy') return 'var(--success)';
    if (status === 'Low Stock') return 'var(--accent)';
    return 'var(--danger)';
  };

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="status"
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip content={<ChartTooltipCard valueFormatter={(v) => String(v)} />} />
          <Bar dataKey="count" name="Variants" radius={[6, 6, 0, 0]} maxBarSize={52}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={colorFor(entry.status)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ComparisonBarChart({
  data = [],
  labelKey = 'name',
  bars = [{ dataKey: 'salesPaise', name: 'Sales', color: 'var(--primary)' }],
  emptyText = 'No chart data available.',
}) {
  if (!data.length) {
    return <p className="caption py-8 text-center">{emptyText}</p>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey={labelKey}
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatAxisRupees}
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip content={<ChartTooltipCard />} />
          {bars.map((b) => (
            <Bar
              key={b.dataKey}
              dataKey={b.dataKey}
              name={b.name}
              fill={b.color || 'var(--primary)'}
              radius={[6, 6, 0, 0]}
              maxBarSize={44}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
