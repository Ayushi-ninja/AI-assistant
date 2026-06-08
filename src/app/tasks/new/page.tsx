'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import type { TaskStatus, TaskPriority } from '@/types'
import {
  ArrowLeft, Sparkles, Loader2, AlertCircle,
  Wand2, Zap, Brain, ChevronDown, CheckCircle
} from 'lucide-react'

export default function NewTaskPage() {
  const router = useRouter()
  const supabase = createClient()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<TaskPriority>('medium')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [aiLoading, setAiLoading] = useState({ improve: false, priority: false })
  const [aiError, setAiError] = useState<string | null>(null)
  const [priorityReason, setPriorityReason] = useState<string | null>(null)

  // ── AI: Improve Task ──────────────────────────────────────────────────────
  const handleImproveTask = async () => {
    if (!title.trim()) { setAiError('Please enter a task title first.'); return }
    setAiLoading((p) => ({ ...p, improve: true }))
    setAiError(null)
    try {
      const res = await fetch('/api/ai/improve-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to improve task')
      setTitle(data.title)
      setDescription(data.description)
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'AI error occurred')
    } finally {
      setAiLoading((p) => ({ ...p, improve: false }))
    }
  }

  // ── AI: Suggest Priority ─────────────────────────────────────────────────
  const handleSuggestPriority = async () => {
    if (!title.trim()) { setAiError('Please enter a task title first.'); return }
    setAiLoading((p) => ({ ...p, priority: true }))
    setAiError(null)
    setPriorityReason(null)
    try {
      const res = await fetch('/api/ai/suggest-priority', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to suggest priority')
      setPriority(data.priority)
      setPriorityReason(data.reason)
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'AI error occurred')
    } finally {
      setAiLoading((p) => ({ ...p, priority: false }))
    }
  }

  // ── Save Task ─────────────────────────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) { setError('Title is required'); return }
    setSaving(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error } = await supabase.from('tasks').insert({
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      user_id: user.id,
    })

    if (error) {
      setError(error.message)
      setSaving(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen page-fade">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-4 flex items-center gap-4"
        style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border)' }}>
        <Link href="/dashboard" className="btn-secondary p-2">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Sparkles size={12} className="text-white" />
          </div>
          <span className="font-semibold text-sm" style={{ color: 'var(--text-secondary)' }}>TaskAI</span>
          <span style={{ color: 'var(--border-light)' }}>/</span>
          <span className="font-semibold text-sm">New Task</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Create a new task</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Use AI to improve your task before saving.
          </p>
        </div>

        {/* AI Error */}
        {aiError && (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm mb-6 animate-fade-in"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
            <AlertCircle size={14} />
            {aiError}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="form-label">Task title <span className="text-red-400">*</span></label>
            <div className="flex gap-2">
              <input
                id="title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Set up CI/CD pipeline for staging environment"
                className="form-input flex-1"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="form-label">Description</label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the task in more detail…"
              className="form-input resize-none"
            />
          </div>

          {/* AI Buttons */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={15} style={{ color: '#a78bfa' }} />
              <span className="text-sm font-semibold" style={{ color: '#a78bfa' }}>AI Assist</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleImproveTask}
                disabled={aiLoading.improve || aiLoading.priority}
                className="btn-ai"
                id="btn-improve-task"
              >
                {aiLoading.improve
                  ? <><Loader2 size={14} className="animate-spin" /> Improving…</>
                  : <><Wand2 size={14} /> Improve Task</>
                }
              </button>
              <button
                type="button"
                onClick={handleSuggestPriority}
                disabled={aiLoading.improve || aiLoading.priority}
                className="btn-ai"
                id="btn-suggest-priority"
              >
                {aiLoading.priority
                  ? <><Loader2 size={14} className="animate-spin" /> Analyzing…</>
                  : <><Zap size={14} /> Suggest Priority</>
                }
              </button>
            </div>

            {/* Priority Reasoning */}
            {priorityReason && (
              <div className="ai-insight mt-4 animate-fade-in flex items-start gap-2">
                <CheckCircle size={14} className="mt-0.5 shrink-0 text-indigo-400" />
                <div>
                  <span className="font-semibold text-xs block mb-0.5">AI Priority Suggestion</span>
                  {priorityReason}
                </div>
              </div>
            )}
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="status" className="form-label">Status</label>
              <div className="relative">
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="form-input appearance-none cursor-pointer pr-8 w-full"
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
            <div>
              <label htmlFor="priority" className="form-label">Priority</label>
              <div className="relative">
                <select
                  id="priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="form-input appearance-none cursor-pointer pr-8 w-full"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>

          {/* Save Error */}
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary" id="btn-save-task">
              {saving
                ? <><Loader2 size={15} className="animate-spin" /> Saving…</>
                : <><CheckCircle size={15} /> Create Task</>
              }
            </button>
            <Link href="/dashboard" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
