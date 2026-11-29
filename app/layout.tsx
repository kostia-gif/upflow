import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Toaster } from '@/components/ui/sonner'
import { ApplicationProvider } from '@/lib/application/context'
import { BrandTheme } from '@/components/apply/brand-theme'
import { DevToolbar } from '@/components/apply/dev-toolbar'
import './globals.css'

// Fonts are bundled in app/fonts (latin subset, from Google Fonts) rather than loaded with next/font/google:
// Turbopack intermittently fails to resolve the font URLs Google returns, which breaks dev and builds.
const dmSans = localFont({ src: './fonts/dm-sans-100-1000.woff2', weight: '100 1000', variable: '--font-dm-sans' })
const outfit = localFont({ src: './fonts/outfit-500-700.woff2', weight: '500 700', variable: '--font-outfit' })
const barlow = localFont({
  src: [
    { path: './fonts/barlow-condensed-600.woff2', weight: '600' },
    { path: './fonts/barlow-condensed-700.woff2', weight: '700' },
  ],
  variable: '--font-barlow',
})
const cormorant = localFont({
  src: './fonts/cormorant-garamond-600-700.woff2',
  weight: '600 700',
  variable: '--font-cormorant',
})
const syne = localFont({ src: './fonts/syne-700-800.woff2', weight: '700 800', variable: '--font-syne' })

export const metadata: Metadata = {
  title: 'UP Apply — application flow prototype',
  description:
    'A three-minute application, then a guided set of get-ready steps. One flow for AIPC, NZMA, Elite and Yoobee.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#2D388E',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`bg-brand-soft ${dmSans.variable} ${outfit.variable} ${barlow.variable} ${cormorant.variable} ${syne.variable}`}
    >
      <body className="antialiased">
        <ApplicationProvider>
          <BrandTheme>{children}</BrandTheme>
          <DevToolbar />
          <Toaster position="top-center" />
        </ApplicationProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
