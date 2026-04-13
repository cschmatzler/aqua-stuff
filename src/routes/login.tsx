import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { ensureGuest, login } from '#/lib/dashboard.functions'

export const Route = createFileRoute('/login')({
  head: () => ({
    meta: [{ title: 'Aqua Stuff — Login' }],
  }),
  loader: () => ensureGuest(),
  component: LoginPage,
})

function LoginPage() {
  const loginFn = useServerFn(login)
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)

    try {
      const result = await loginFn({
        data: {
          password: formData.get('password'),
        },
      })

      if (!result.success) {
        setError(result.message)
        return
      }

      await navigate({ to: '/' })
    } catch (caughtError) {
      setError(
        caughtError instanceof Error && caughtError.message
          ? caughtError.message
          : 'Unable to unlock the dashboard.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6">
      <section className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Aqua Stuff
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter the password to access your dashboard.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              autoComplete="current-password"
              id="password"
              name="password"
              required
              type="password"
              placeholder="Enter password"
            />
          </div>

          {error ? (
            <p className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Unlocking…' : 'Unlock'}
          </Button>
        </form>
      </section>
    </main>
  )
}