import { ArrowLeft, Check } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { LogoMark, Wordmark } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'

const SAVED = [
  {
    title: 'Your holding profile',
    detail: 'Farmer, crop, district and land size come back exactly as you left them.',
  },
  {
    title: 'Scenarios & holding window',
    detail: 'Rain, disease, storage and price toggles stay set across visits.',
  },
  {
    title: 'CropVision scan history',
    detail: 'Every leaf scan is kept and feeds the digital twin next time you sign in.',
  },
]

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-background md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex min-h-svh flex-col px-5 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Bhoomi Setu home">
            <LogoMark />
            <Wordmark />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to home
            </Link>
          </div>
        </div>

        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>

        <p className="max-w-md text-[11px] leading-relaxed text-muted-foreground">
          Estimates are decision support, never a guarantee. Your account stores only your name,
          email and the preferences you set inside the decision deck.
        </p>
      </div>

      <aside className="relative m-0 hidden overflow-hidden bg-primary md:m-3 md:block md:rounded-3xl lg:m-4 lg:rounded-[28px]">
        <Image
          src="/images/fields-aerial.png"
          alt="Aerial view of farmland in Uttar Pradesh"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-70"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-primary via-primary/85 to-primary/25"
          aria-hidden="true"
        />
        <div className="relative flex h-full flex-col justify-end gap-8 p-10 text-primary-foreground xl:p-14">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase opacity-80">
              भूमि सेतु · soil to market
            </p>
            <p className="mt-3 max-w-md font-display text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-4xl">
              One decision deck, now tied to your account.
            </p>
          </div>
          <ul className="space-y-4">
            {SAVED.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary-foreground/15">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed opacity-80">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
