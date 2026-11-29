import Link from 'next/link'

export function Footer() {
  return (
    <footer className="app-footer hidden border-t bg-background md:block">
      <div className="mx-auto max-w-4xl px-4 py-6">
        <div className="flex flex-col items-center justify-center gap-4 text-sm text-muted-foreground sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <Link 
              href="/about" 
              className="inline-flex min-h-touch items-center transition-colors hover:text-foreground"
            >
              About
            </Link>
            <span aria-hidden="true" className="text-muted-foreground/50">•</span>
            <Link 
              href="/about?tab=acknowledgements" 
              className="inline-flex min-h-touch items-center transition-colors hover:text-foreground"
            >
              Acknowledgements
            </Link>
            <span aria-hidden="true" className="text-muted-foreground/50">•</span>
            <Link 
              href="/privacy" 
              className="inline-flex min-h-touch items-center transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <span aria-hidden="true" className="text-muted-foreground/50">•</span>
            <Link 
              href="/privacy/delete-account" 
              className="inline-flex min-h-touch items-center transition-colors hover:text-foreground"
            >
              Delete Account
            </Link>
          </div>
          <p className="type-caption text-text-secondary">
            © {new Date().getFullYear()} Deen Companion
          </p>
        </div>
      </div>
    </footer>
  )
}
