import { Link } from '@tanstack/react-router'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-foreground no-underline"
        >
          Aqua Stuff
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground no-underline transition-colors hover:bg-accent"
          >
            Login
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}