import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, CheckCircle, Zap, Brain, ArrowRight, Shield } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI Task Improvement',
    description: 'Let GPT-4o rewrite your tasks to be clearer, more professional, and actionable.',
    color: 'from-indigo-500/20 to-purple-500/20',
    border: 'border-indigo-500/20',
    iconColor: 'text-indigo-400',
  },
  {
    icon: Zap,
    title: 'Smart Priority Suggestions',
    description: 'AI analyzes your task context and recommends the ideal priority level with reasoning.',
    color: 'from-amber-500/20 to-orange-500/20',
    border: 'border-amber-500/20',
    iconColor: 'text-amber-400',
  },
  {
    icon: CheckCircle,
    title: 'Auto Subtask Generation',
    description: 'Automatically break down complex tasks into 3–5 specific, actionable subtasks.',
    color: 'from-emerald-500/20 to-teal-500/20',
    border: 'border-emerald-500/20',
    iconColor: 'text-emerald-400',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your tasks are protected with Supabase Row Level Security — only you can see your data.',
    color: 'from-blue-500/20 to-cyan-500/20',
    border: 'border-blue-500/20',
    iconColor: 'text-blue-400',
  },
]

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen flex flex-col page-fade">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg gradient-text">TaskAI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-secondary text-sm px-4 py-2">
            Sign In
          </Link>
          <Link href="/signup" className="btn-primary text-sm">
            Get Started <ArrowRight size={14} />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-4xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-8 animate-fade-in"
          style={{
            background: 'rgba(99,102,241,0.1)',
            border: '1px solid rgba(99,102,241,0.3)',
            color: '#a78bfa',
          }}>
          <span className="glow-dot" />
          Powered by GPT-4o &amp; Supabase
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold mb-6 leading-tight animate-slide-up">
          Manage tasks{' '}
          <span className="gradient-text">intelligently</span>
        </h1>

        <p className="text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed animate-slide-up">
          TaskAI combines powerful task management with GPT-4o AI to help you write better tasks,
          prioritize smarter, and break down complex projects — all in one beautiful interface.
        </p>

        <div className="flex items-center gap-4 animate-slide-up">
          <Link href="/signup" className="btn-primary px-8 py-3 text-base">
            Start for free <ArrowRight size={16} />
          </Link>
          <Link href="/login" className="btn-secondary px-8 py-3 text-base">
            Sign in
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 pb-24 max-w-6xl mx-auto w-full">
        <h2 className="text-2xl font-bold text-center mb-12" style={{ color: 'var(--text-secondary)' }}>
          AI features that actually save you time
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => {
            const Icon = f.icon
            return (
              <div key={f.title} className={`glass-card p-6 bg-gradient-to-br ${f.color} ${f.border}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 bg-black/20`}>
                  <Icon size={20} className={f.iconColor} />
                </div>
                <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--text-primary)' }}>
                  {f.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {f.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
        Built with Next.js 14, Supabase &amp; OpenAI GPT-4o
      </footer>
    </main>
  )
}
