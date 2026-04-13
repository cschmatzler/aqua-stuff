import { env } from 'cloudflare:workers'
import { getRequest, setResponseHeader } from '@tanstack/react-start/server'

const COOKIE_NAME = 'aqua_session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30
const encoder = new TextEncoder()

function parseCookies(cookieHeader: string | null) {
  const cookies = new Map<string, string>()

  if (!cookieHeader) {
    return cookies
  }

  for (const part of cookieHeader.split(';')) {
    const [rawName, ...rawValue] = part.trim().split('=')

    if (!rawName || rawValue.length === 0) {
      continue
    }

    cookies.set(rawName, rawValue.join('='))
  }

  return cookies
}

function toBase64Url(bytes: Uint8Array) {
  let binary = ''

  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return bytes
}

async function signValue(value: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(env.SESSION_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )

  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
  return toBase64Url(new Uint8Array(signature))
}

function timingSafeEqual(left: string, right: string) {
  if (left.length !== right.length) {
    return false
  }

  let mismatch = 0

  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }

  return mismatch === 0
}

function buildCookie(value: string, maxAge: number) {
  const request = getRequest()
  const isSecure = new URL(request.url).protocol === 'https:'

  return [
    `${COOKIE_NAME}=${value}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
    isSecure ? 'Secure' : '',
  ]
    .filter(Boolean)
    .join('; ')
}

export async function isAuthenticatedRequest() {
  const request = getRequest()
  const cookie = parseCookies(request.headers.get('cookie')).get(COOKIE_NAME)

  if (!cookie) {
    return false
  }

  const [payload, signature] = cookie.split('.')

  if (!payload || !signature) {
    return false
  }

  try {
    const expectedSignature = await signValue(payload)

    if (!timingSafeEqual(signature, expectedSignature)) {
      return false
    }

    const session = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload)),
    ) as {
      expiresAt: number
    }

    return session.expiresAt > Date.now()
  } catch {
    return false
  }
}

export async function verifyPassword(password: string) {
  return password === env.AQUA_PASSWORD
}

export async function createSession() {
  const payload = toBase64Url(
    encoder.encode(
      JSON.stringify({
        expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
      }),
    ),
  )

  const signature = await signValue(payload)
  setResponseHeader(
    'Set-Cookie',
    buildCookie(`${payload}.${signature}`, SESSION_MAX_AGE_SECONDS),
  )
}

export function clearSession() {
  setResponseHeader('Set-Cookie', buildCookie('', 0))
}
