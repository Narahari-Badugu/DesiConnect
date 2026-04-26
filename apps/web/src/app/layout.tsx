import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MyDesiKonnect — Carry What Matters',
  description: 'Trusted community platform for the Desi diaspora',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
