import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { MetricSummaryCard } from '#/components/dashboard/MetricSummaryCard'
import { ParameterChart } from '#/components/dashboard/ParameterChart'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Textarea } from '#/components/ui/textarea'
import {
  formatMetricValue,
  formatReadingTimestamp,
  formatReadingDate,
  parameterMeta,
  type ParameterKey,
} from '#/lib/readings'
import { createReading, getDashboardData, logout } from '#/lib/dashboard.functions'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [{ title: 'Aqua Stuff' }],
  }),
  loader: () => getDashboardData(),
  component: DashboardPage,
})

const fieldConfig = [
  { name: 'temperatureC', label: 'Temperature', unit: '°C', step: '0.1', min: '0', max: '45' },
  { name: 'ph', label: 'pH', unit: '', step: '0.1', min: '0', max: '14' },
  { name: 'ghDgh', label: 'GH', unit: 'dGH', step: '0.1', min: '0', max: '40' },
  { name: 'khDkh', label: 'KH', unit: 'dKH', step: '0.1', min: '0', max: '40' },
  { name: 'ammoniaPpm', label: 'Ammonia', unit: 'ppm', step: '0.01', min: '0', max: '20' },
  { name: 'nitritePpm', label: 'Nitrite', unit: 'ppm', step: '0.01', min: '0', max: '20' },
  { name: 'nitratePpm', label: 'Nitrate', unit: 'ppm', step: '0.1', min: '0', max: '500' },
  { name: 'phosphatePpm', label: 'Phosphate', unit: 'ppm', step: '0.01', min: '0', max: '20' },
  { name: 'tdsPpm', label: 'TDS', unit: 'ppm', step: '1', min: '0', max: '5000' },
] as const

function DashboardPage() {
  const { readings } = Route.useLoaderData()
  const createReadingFn = useServerFn(createReading)
  const logoutFn = useServerFn(logout)
  const router = useRouter()
  const navigate = useNavigate()
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const latestReading = readings[0] ?? null
  const previousReading = readings[1] ?? null

  const chartSeries = parameterMeta.map((meta) => ({
    ...meta,
    points: [...readings]
      .reverse()
      .map((reading) => ({
        createdAt: formatReadingTimestamp(reading.createdAt),
        label: formatReadingDate(reading.createdAt),
        value: reading[meta.key],
      })),
  }))

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setSaveError(null)

    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      await createReadingFn({
        data: {
          temperatureC: formData.get('temperatureC'),
          ph: formData.get('ph'),
          ghDgh: formData.get('ghDgh'),
          khDkh: formData.get('khDkh'),
          ammoniaPpm: formData.get('ammoniaPpm'),
          nitritePpm: formData.get('nitritePpm'),
          nitratePpm: formData.get('nitratePpm'),
          phosphatePpm: formData.get('phosphatePpm'),
          tdsPpm: formData.get('tdsPpm'),
          notes: formData.get('notes')?.toString() ?? '',
        },
      })

      form.reset()
      await router.invalidate()
    } catch (error) {
      setSaveError(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true)

    try {
      await logoutFn()
      await navigate({ to: '/login' })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <main className="px-4 py-8 xl:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Water Parameters
          </h1>
          {latestReading && (
            <p className="mt-1 text-sm text-muted-foreground">
              Last reading: {formatReadingTimestamp(latestReading.createdAt)}
            </p>
          )}
        </div>
        <Button onClick={handleLogout} disabled={isLoggingOut} variant="outline" size="sm">
          {isLoggingOut ? 'Locking…' : 'Lock'}
        </Button>
      </div>

      {/* Metric cards */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {parameterMeta.map((metric) => (
          <MetricSummaryCard
            key={metric.key}
            label={metric.label}
            metricKey={metric.key}
            value={latestReading?.[metric.key] ?? null}
            delta={getDelta(metric.key, latestReading, previousReading)}
          />
        ))}
      </div>

      {/* Charts + Form layout */}
      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            {chartSeries.map((metric) => (
              <ParameterChart
                key={metric.key}
                title={metric.label}
                unit={metric.unit}
                color={metric.color}
                metricKey={metric.key}
                points={metric.points}
              />
            ))}
          </div>

          {/* Table */}
          <div className="rounded-lg border border-border bg-card">
            <div className="border-b border-border px-4 py-3">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-sm font-semibold text-card-foreground">
                  Readings
                </h2>
                <p className="m-0 text-xs text-muted-foreground">
                  {readings.length === 0
                    ? 'No readings'
                    : `${readings.length} total`}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <caption className="sr-only">
                  Aquarium readings in reverse chronological order.
                </caption>
                <thead>
                  <tr className="border-b border-border">
                    {['Date', 'Temp', 'pH', 'GH', 'KH', 'NH₃', 'NO₂', 'NO₃', 'PO₄', 'TDS', 'Notes'].map(
                      (column) => (
                        <th
                          key={column}
                          scope="col"
                          className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground"
                        >
                          {column}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {readings.length > 0 ? (
                    readings.map((reading) => (
                      <tr
                        key={reading.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="px-3 py-2.5 font-medium text-card-foreground">
                          {formatReadingTimestamp(reading.createdAt)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('temperatureC', reading.temperatureC)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('ph', reading.ph)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('ghDgh', reading.ghDgh)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('khDkh', reading.khDkh)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('ammoniaPpm', reading.ammoniaPpm)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('nitritePpm', reading.nitritePpm)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('nitratePpm', reading.nitratePpm)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('phosphatePpm', reading.phosphatePpm)}
                        </td>
                        <td className="px-3 py-2.5">
                          {formatMetricValue('tdsPpm', reading.tdsPpm)}
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground">
                          {reading.notes || '—'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={11}
                        className="px-3 py-8 text-center text-muted-foreground"
                      >
                        No readings yet. Log your first test result.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* New reading form */}
        <div className="h-fit rounded-lg border border-border bg-card p-4 xl:sticky xl:top-20">
          <h2 className="m-0 text-sm font-semibold text-card-foreground">
            New reading
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Timestamp is set automatically. All chemistry values use metric units. Use . or , for decimals.
          </p>

          <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-3 sm:grid-cols-2">
              {fieldConfig.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <Label htmlFor={field.name} className="text-xs">
                    {field.label}
                    {field.unit && (
                      <span className="ml-1 text-muted-foreground">
                        ({field.unit})
                      </span>
                    )}
                  </Label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="—"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes" className="text-xs">
                Notes
              </Label>
              <Textarea
                id="notes"
                name="notes"
                maxLength={500}
                placeholder="Dosing, water changes, observations…"
                className="min-h-16"
              />
            </div>

            {saveError ? (
              <p className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {saveError}
              </p>
            ) : null}

            <Button className="w-full" disabled={isSaving} type="submit">
              {isSaving ? 'Saving…' : 'Save reading'}
            </Button>
          </form>
        </div>
      </div>
    </main>
  )
}

function getDelta(
  key: ParameterKey,
  latest: Route['types']['loaderData']['readings'][number] | null,
  previous: Route['types']['loaderData']['readings'][number] | null,
) {
  if (!latest || !previous) {
    return null
  }

  return latest[key] - previous[key]
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Something went wrong while saving the reading.'
}