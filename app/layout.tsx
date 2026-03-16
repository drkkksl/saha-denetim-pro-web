import type { Metadata, Viewport } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { DashboardHeader } from '@/components/dashboard/header'
import { SidebarNav } from '@/components/dashboard/sidebar-nav'
import RightPanel from '@/components/dashboard/right-panel'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: 'Medical Park Antalya - ISG Denetim Portali',
  description: 'Medical Park Antalya Hastanesi Is Sagligi ve Guvenligi Denetim Portali',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png',  media: '(prefers-color-scheme: dark)'  },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = { themeColor: '#0F6B8C' }

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className={`${inter.variable} ${plusJakarta.variable} font-sans antialiased`}>
        <div className="flex flex-col h-screen overflow-hidden bg-background">
          <DashboardHeader />
          <div className="flex flex-1 overflow-hidden">
            <SidebarNav />
            <main className="flex-1 overflow-y-auto" style={{ background:'#F0F4F8' }}>
              {children}
            </main>
            <aside className="w-72 shrink-0 overflow-y-auto border-l border-border bg-card">
              <RightPanel />
            </aside>
          </div>
        </div>
        <Analytics />
      </body>
    </html>
  )
}
