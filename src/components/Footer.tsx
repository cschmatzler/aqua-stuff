export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 text-center text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p className="m-0">&copy; {year} Aqua Stuff</p>
        <p className="m-0">TanStack Start · Cloudflare Workers</p>
      </div>
    </footer>
  )
}