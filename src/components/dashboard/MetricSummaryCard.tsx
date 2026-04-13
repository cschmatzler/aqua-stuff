import type { ParameterKey } from '#/lib/readings'
import { formatMetricValue } from '#/lib/readings'

interface MetricSummaryCardProps {
  label: string
  metricKey: ParameterKey
  value: number | null
  delta: number | null
}

function formatDelta(metricKey: ParameterKey, delta: number | null) {
  if (delta == null) {
    return null
  }

  if (delta === 0) {
    return 'No change'
  }

  const direction = delta > 0 ? '+' : ''
  const absolute = Math.abs(delta)

  return `${direction}${direction === '+' ? '' : '-'}${formatMetricValue(metricKey, absolute)}`
}

function getDeltaColor(delta: number | null) {
  if (delta == null || delta === 0) return 'text-muted-foreground'
  // For ammonia, nitrite, and nitrate — going up is bad
  return delta > 0 ? 'text-foreground' : 'text-foreground'
}

export function MetricSummaryCard({
  label,
  metricKey,
  value,
  delta,
}: MetricSummaryCardProps) {
  const hasValue = value !== null

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="m-0 text-sm font-medium text-muted-foreground">{label}</p>
        {value !== null && (
          <span className="text-xs text-muted-foreground">
            {metricKey === 'temperatureC'
              ? '°C'
              : metricKey === 'ph'
                ? ''
                : metricKey === 'ghDgh'
                  ? 'dGH'
                  : metricKey === 'khDkh'
                    ? 'dKH'
                    : 'ppm'}
          </span>
        )}
      </div>
      <p className="m-0 mt-1 text-2xl font-bold tracking-tight text-card-foreground">
        {hasValue ? formatMetricValue(metricKey, value) : '—'}
      </p>
      {delta !== null && delta !== 0 && (
        <p className={`m-0 mt-0.5 text-xs font-medium ${getDeltaColor(delta)}`}>
          {formatDelta(metricKey, delta)}
        </p>
      )}
      {delta === 0 && hasValue && (
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">No change</p>
      )}
      {!hasValue && (
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">No data yet</p>
      )}
    </div>
  )
}