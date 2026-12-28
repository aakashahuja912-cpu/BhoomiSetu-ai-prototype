import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Sans_Devanagari } from 'next/font/google'

import { Providers } from '@/components/providers'
import './globals.css'

// Stitch design system: Inter for every UI surface, Noto Sans Devanagari for Hindi copy.
const sans = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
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
    { media: '(prefers-color-scheme: light)', color: '#F7F8F1' },
    { media: '(prefers-color-scheme: dark)', color: '#101A14' },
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
      className={`${sans.variable} ${devanagari.variable} bg-background`}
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
