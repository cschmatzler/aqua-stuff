import type { ParameterKey } from '#/lib/readings'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface ChartPoint {
  createdAt: string
  label: string
  value: number
}

interface ParameterChartProps {
  title: string
  unit: string
  color: string
  metricKey: ParameterKey
  points: Array<ChartPoint>
}

export function ParameterChart({
  title,
  unit,
  color,
  points,
}: ParameterChartProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="m-0 text-sm font-semibold text-card-foreground">
          {title}
        </h3>
        {unit && (
          <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
            {unit}
          </span>
        )}
      </div>

      {points.length > 0 ? (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ left: -20, right: 4, top: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 14% 83%)" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                minTickGap={24}
                fontSize={12}
                stroke="hsl(215 14% 50%)"
                tick={{ fill: 'hsl(215 14% 50%)' }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={40}
                fontSize={12}
                stroke="hsl(215 14% 50%)"
                tick={{ fill: 'hsl(215 14% 50%)' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--popover)',
                  color: 'var(--popover-foreground)',
                  fontSize: '13px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
                labelStyle={{ color: 'var(--muted-foreground)', fontWeight: 600, fontSize: '12px' }}
                formatter={(value: number) => [
                  unit ? `${value} ${unit}` : value,
                  title,
                ]}
                labelFormatter={(_, payload) => {
                  const point = payload?.[0]?.payload as ChartPoint | undefined
                  return point?.createdAt ?? ''
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                dot={{ r: 3, strokeWidth: 0, fill: color }}
                activeDot={{ r: 4, strokeWidth: 0, fill: color }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-48 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
          No data yet
        </div>
      )}
    </div>
  )
}