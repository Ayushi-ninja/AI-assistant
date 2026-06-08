import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'TaskAI — AI-Powered Smart Task Manager',
  description:
    'Manage your tasks smarter with GPT-4o AI assistance. Improve tasks, suggest priorities, and generate subtasks automatically.',
  keywords: ['task manager', 'AI productivity', 'GPT-4o', 'smart tasks', 'Supabase'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="antialiased">
        <div className="mesh-bg" />
        {children}
      </body>
    </html>
  )
}
