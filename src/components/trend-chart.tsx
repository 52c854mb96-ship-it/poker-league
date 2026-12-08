"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type TrendPoint = {
  /** Short date for the axis, e.g. "12 Mar". */
  label: string;
  /** Running total after this night, in display units. */
  total: number;
  /** This night's own result, in display units. */
  change: number;
};

// A gold step dark enough to sit in the chart-safe lightness band on the
// dark surface. Text never takes this colour; only the mark does.
const SERIES = "#b8923c";
const GRID = "#1e2a24";
const AXIS_TEXT = "#8f9c95";

function compact(value: number): string {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

/** Running total over time: net profit for cash, points for tournaments. */
export function TrendChart({
  points,
  unitLabel,
  prefix = "",
}: {
  points: TrendPoint[];
  /** What the number is, for the tooltip: "Net" or "Points". */
  unitLabel: string;
  /** Currency symbol shown before values, if any. */
  prefix?: string;
}) {
  const signed = (value: number) =>
    `${value < 0 ? "−" : value > 0 ? "+" : ""}${prefix}${new Intl.NumberFormat("en", {
      maximumFractionDigits: 2,
    }).format(Math.abs(value))}`;

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: AXIS_TEXT, fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: GRID }}
            minTickGap={28}
          />
          <YAxis
            tick={{ fill: AXIS_TEXT, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={compact}
          />
          <ReferenceLine y={0} stroke="#2c3c34" />
          <Tooltip
            cursor={{ stroke: "#5f6c65", strokeWidth: 1 }}
            content={({ active, payload }) => {
              const point = active ? (payload?.[0]?.payload as TrendPoint | undefined) : undefined;
              if (!point) return null;
              return (
                <div className="tabular rounded-xl border border-line-strong bg-raised px-3 py-2 text-sm shadow-xl">
                  <p className="font-medium text-text">{point.label}</p>
                  <p className="text-muted">
                    That night <span className="text-text">{signed(point.change)}</span>
                  </p>
                  <p className="text-muted">
                    {unitLabel} so far <span className="text-text">{signed(point.total)}</span>
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="linear"
            dataKey="total"
            stroke={SERIES}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            fill={SERIES}
            fillOpacity={0.1}
            dot={points.length <= 24 ? { r: 3, fill: SERIES, stroke: "#0e1512", strokeWidth: 2 } : false}
            activeDot={{ r: 5, fill: SERIES, stroke: "#0e1512", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
