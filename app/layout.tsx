import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { AppLayout } from '@/components/medgroup/AppLayout'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'MediHub · Compra grupal de medicamentos',
  description:
    'MediHub agrupa personas que necesitan los mismos medicamentos o productos de salud para negociar mejores precios con farmacias autorizadas.',
  keywords: ['salud', 'medicamentos', 'compra grupal', 'farmacias', 'ahorro'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${inter.variable} bg-background`}>
      <body className="font-sans antialiased">
        <Providers>
          <AppLayout>
            {children}
          </AppLayout>
        </Providers>
      </body>
    </html>
  )
}
