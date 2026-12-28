import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Manrope, Noto_Sans_Devanagari } from 'next/font/google'

import { Providers } from '@/components/providers'
import './globals.css'

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
})

const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

// Devanagari fallback so Hindi labels and copy render with the same voice as the Latin type.
const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-devanagari',
  display: 'swap',
})

const themeScript = `(function(){try{var s=localStorage.getItem('bhoomi-theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark'}}catch(e){}})();`

export const metadata: Metadata = {
  title: {
    default: 'Bhoomi Setu — From soil to market, intelligence at every step',
    template: '%s · Bhoomi Setu',
  },
  description:
    'Bhoomi Setu is an agricultural intelligence and climate-resilience prototype for Uttar Pradesh: crop disease triage, climate risk, cold-chain monitoring, mandi discovery, route optimisation and a farm-to-market digital twin in one decision engine.',
  applicationName: 'Bhoomi Setu',
  generator: 'v0.app',
  keywords: [
    'agritech',
    'Uttar Pradesh farmers',
    'crop disease detection',
    'cold chain monitoring',
    'mandi prices',
    'climate risk',
    'digital twin',
  ],
  authors: [{ name: 'Bhoomi Setu' }],
  openGraph: {
    title: 'Bhoomi Setu — From soil to market',
    description:
      'One decision engine between the field and the mandi: climate risk, crop health, cold storage, price intelligence and a farm-to-market digital twin.',
    type: 'website',
    siteName: 'Bhoomi Setu',
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3efe3' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1a13' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${devanagari.variable} bg-background`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-svh bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
