import React from 'react';
import {
  Area,
  AreaChart as RechartsAreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts';
import { cx, formatCurrency } from '../../lib/utils';

export function AreaChart({
  data = [],
  index = 'date',
  categories = ['amount'],
  colors = ['#3b82f6'],
  referenceValue,
  referenceLabel = 'Average',
  className,
  yAxisWidth = 65,
}) {
  return (
    <div className={cx('w-full h-72', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="tremor-area-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors[0]} stopOpacity={0.45} />
              <stop offset="95%" stopColor={colors[0]} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey={index}
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={{ stroke: '#e5e7eb' }}
            dy={8}
          />
          <YAxis
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={yAxisWidth}
            tickFormatter={(v) => `GH₵${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="rounded-xl border border-neutral-200 bg-white p-3 shadow-xl text-xs font-sans text-[#191C1F]">
                    <p className="font-semibold text-neutral-500 mb-1">{label}</p>
                    <p className="text-blue-900 font-bold text-sm">
                      {formatCurrency(payload[0].value)}
                    </p>
                    {payload[0].payload.source && (
                      <p className="text-neutral-500 text-[11px] mt-0.5">
                        {payload[0].payload.source}
                      </p>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />
          {referenceValue && (
            <ReferenceLine
              y={referenceValue}
              stroke="#2563eb"
              strokeDasharray="4 4"
              label={{
                value: `${referenceLabel}: GH₵${referenceValue}`,
                fill: '#1d4ed8',
                fontSize: 11,
                position: 'top',
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey={categories[0]}
            stroke={colors[0]}
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#tremor-area-gradient)"
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}
