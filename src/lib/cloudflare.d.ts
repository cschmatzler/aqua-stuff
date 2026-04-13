interface D1RunResult {
  success: boolean
}

interface D1PreparedStatement {
  bind(...values: ReadonlyArray<unknown>): D1PreparedStatement
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<{ results: Array<T> }>
  run(): Promise<D1RunResult>
}

interface D1Database {
  prepare(query: string): D1PreparedStatement
  exec(query: string): Promise<D1RunResult>
}

interface AquaBindings {
  DB: D1Database
  AQUA_PASSWORD: string
  SESSION_SECRET: string
}

declare module 'cloudflare:workers' {
  export const env: AquaBindings
}
