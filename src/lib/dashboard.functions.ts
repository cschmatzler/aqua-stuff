import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { clearSession, createSession, isAuthenticatedRequest, verifyPassword } from './auth.server'
import { insertReading, listReadings } from './readings.server'
import { loginInputSchema, readingInputSchema } from './readings'

export const ensureGuest = createServerFn({ method: 'GET' }).handler(async () => {
  if (await isAuthenticatedRequest()) {
    throw redirect({ to: '/' })
  }

  return null
})

export const getDashboardData = createServerFn({ method: 'GET' }).handler(
  async () => {
    if (!(await isAuthenticatedRequest())) {
      throw redirect({ to: '/login' })
    }

    return {
      readings: await listReadings(),
    }
  },
)

export const login = createServerFn({ method: 'POST' })
  .inputValidator(loginInputSchema)
  .handler(async ({ data }) => {
    if (!(await verifyPassword(data.password))) {
      return {
        success: false as const,
        message: 'That password did not match.',
      }
    }

    await createSession()

    return {
      success: true as const,
    }
  })

export const logout = createServerFn({ method: 'POST' }).handler(async () => {
  clearSession()

  return {
    success: true as const,
  }
})

export const createReading = createServerFn({ method: 'POST' })
  .inputValidator(readingInputSchema)
  .handler(async ({ data }) => {
    if (!(await isAuthenticatedRequest())) {
      throw redirect({ to: '/login' })
    }

    await insertReading(data)

    return {
      success: true as const,
    }
  })
