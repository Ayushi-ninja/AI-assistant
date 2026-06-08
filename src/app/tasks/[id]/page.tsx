'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import type { Task, TaskStatus, TaskPriority, Subtask } from '@/types'
import {
  ArrowLeft, Sparkles, Loader2, AlertCircle, Wand2, Zap,
  ListChecks, CheckCircle2, Circle, ChevronDown, Save,
  Trash2, Brain, RefreshCw
} from 'lucide-react'

export default function TaskDetailPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const supabase = createClient()

  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Editable fields
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<TaskPriority>('medium')

  // Save state
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // AI state
  const [aiLoading, setAiLoading] = useState({ improve: false, priority: false, subtasks: false })
  const [aiError, setAiError] = useState<string | null>(null)
  const [priorityReason, setPriorityReason] = useState<string | null>(null)
  const [subtasks, setSubtasks] = useState<Subtask[]>([])

  // ── Fetch Task ──────────────────────────────────────────────────────────
  const fetchTask = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !data) {
      setNotFound(true)
    } else {
      const t = data as Task
      setTask(t)
      setTitle(t.title)
      setDescription(t.description ?? '')
      setStatus(t.status)
      setPriority(t.priority)
    }
    setLoading(false)
  }, [id, supabase])

  useEffect(() => {
    fetchTask()
  }, [fetchTask])

  // ── Save Changes ────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!title.trim()) { setSaveError('Title cannot be empty'); return }
    setSaving(true)
    setSaveError(null)
    setSaved(false)

    const { error } = await supabase
      .from('tasks')
      .update({ title: title.trim(), description: description.trim() || null, status, priority })
      .eq('id', id)

    if (error) {
      setSaveError(error.message)
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  // ── Delete Task ─────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!confirm('Delete this task? This action cannot be undone.')) return
    setDeleting(true)
    await supabase.from('tasks').delete().eq('id', id)
    router.push('/dashboard')
    router.refresh()
  }

  // ── AI: Improve Task ────────────────────────────────────────────────────
  const handleImproveTask = async () => {
    setAiLoading((p) => ({ ...p, improve: true }))
    setAiError(null)
    try {
      const res = await fetch('/api/ai/improve-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setTitle(data.title)
      setDescription(data.description)
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Failed to improve task')
    } finally {
      setAiLoading((p) => ({ ...p, improve: false }))
    }
  }

  // ── AI: Suggest Priority ────────────────────────────────────────────────
  const handleSuggestPriority = async () => {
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
      if (!res.ok) throw new Error(data.error)
      setPriority(data.priority)
      setPriorityReason(data.reason)
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Failed to suggest priority')
    } finally {
      setAiLoading((p) => ({ ...p, priority: false }))
    }
  }

  // ── AI: Generate Subtasks ───────────────────────────────────────────────
  const handleGenerateSubtasks = async () => {
    setAiLoading((p) => ({ ...p, subtasks: true }))
    setAiError(null)
    setSubtasks([])
    try {
      const res = await fetch('/api/ai/generate-subtasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSubtasks(
        (data.subtasks as string[]).map((text, i) => ({
          id: `sub-${Date.now()}-${i}`,
          text,
          completed: false,
        }))
      )
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate subtasks')
    } finally {
      setAiLoading((p) => ({ ...p, subtasks: false }))
    }
  }

  const toggleSubtask = (subId: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, completed: !s.completed } : s))
    )
  }

  // ── Render States ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading task…</p>
        </div>
      </div>
    )
  }

  if (notFound || !task) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-10 text-center max-w-sm">
          <AlertCircle size={36} className="mx-auto mb-4 text-red-400" />
          <h2 className="text-lg font-bold mb-2">Task not found</h2>
          <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
            This task may have been deleted or you don&apos;t have access.
          </p>
          <Link href="/dashboard" className="btn-primary inline-flex">
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen page-fade">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between"
        style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="btn-secondary p-2">
            <ArrowLeft size={16} />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles size={12} className="text-white" />
            </div>
            <span className="font-semibold text-sm" style={{ color: 'var(--text-secondary)' }}>TaskAI</span>
            <span style={{ color: 'var(--border-light)' }}>/</span>
            <span className="font-semibold text-sm truncate max-w-[200px]">{task.title}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary text-sm"
            id="btn-save-changes"
          >
            {saving
              ? <><Loader2 size={14} className="animate-spin" /> Saving…</>
              : saved
              ? <><CheckCircle2 size={14} /> Saved!</>
              : <><Save size={14} /> Save Changes</>
            }
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn-danger text-sm p-2.5"
            title="Delete task"
          >
            {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        {/* Save / AI Error */}
        {(saveError || aiError) && (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm animate-fade-in"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
            <AlertCircle size={14} />
            {saveError || aiError}
          </div>
        )}

        {saved && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm animate-fade-in"
            style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', color: '#4ade80' }}>
            <CheckCircle2 size={14} />
            Task saved successfully!
          </div>
        )}

        {/* Title & Description */}
        <div className="glass-card p-6 space-y-5">
          <div>
            <label htmlFor="task-title" className="form-label">Task title</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
            />
          </div>
          <div>
            <label htmlFor="task-description" className="form-label">Description</label>
            <textarea
              id="task-description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description…"
              className="form-input resize-none"
            />
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-status" className="form-label">Status</label>
              <div className="relative">
                <select
                  id="task-status"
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
              <label htmlFor="task-priority" className="form-label">Priority</label>
              <div className="relative">
                <select
                  id="task-priority"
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

          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Created {new Date(task.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        {/* AI Panel */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <Brain size={16} style={{ color: '#a78bfa' }} />
            <h2 className="font-semibold" style={{ color: '#a78bfa' }}>AI Features</h2>
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            <button
              type="button"
              onClick={handleImproveTask}
              disabled={Object.values(aiLoading).some(Boolean)}
              className="btn-ai"
              id="btn-detail-improve"
            >
              {aiLoading.improve
                ? <><Loader2 size={14} className="animate-spin" /> Improving…</>
                : <><Wand2 size={14} /> Improve Task</>
              }
            </button>

            <button
              type="button"
              onClick={handleSuggestPriority}
              disabled={Object.values(aiLoading).some(Boolean)}
              className="btn-ai"
              id="btn-detail-priority"
            >
              {aiLoading.priority
                ? <><Loader2 size={14} className="animate-spin" /> Analyzing…</>
                : <><Zap size={14} /> Suggest Priority</>
              }
            </button>

            <button
              type="button"
              onClick={handleGenerateSubtasks}
              disabled={Object.values(aiLoading).some(Boolean)}
              className="btn-ai"
              id="btn-detail-subtasks"
            >
              {aiLoading.subtasks
                ? <><Loader2 size={14} className="animate-spin" /> Generating…</>
                : <><ListChecks size={14} /> Generate Subtasks</>
              }
            </button>
          </div>

          {/* Priority Reason */}
          {priorityReason && (
            <div className="ai-insight animate-fade-in flex items-start gap-2 mb-4">
              <Zap size={13} className="mt-0.5 shrink-0 text-indigo-400" />
              <div>
                <span className="font-semibold text-xs block mb-0.5">Priority Suggestion — {priority.charAt(0).toUpperCase() + priority.slice(1)}</span>
                {priorityReason}
              </div>
            </div>
          )}

          {/* Subtasks loading skeleton */}
          {aiLoading.subtasks && (
            <div className="space-y-2 animate-pulse mt-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }} />
              ))}
            </div>
          )}

          {/* Subtasks checklist */}
          {subtasks.length > 0 && (
            <div className="mt-2 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <ListChecks size={14} style={{ color: '#a78bfa' }} />
                  Generated Subtasks
                  <span className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8' }}>
                    {subtasks.filter((s) => s.completed).length}/{subtasks.length}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={handleGenerateSubtasks}
                  disabled={Object.values(aiLoading).some(Boolean)}
                  className="btn-secondary text-xs p-1.5"
                  title="Regenerate subtasks"
                >
                  <RefreshCw size={12} />
                </button>
              </div>
              <div className="space-y-2">
                {subtasks.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleSubtask(sub.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group"
                    style={sub.completed
                      ? { background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)' }
                      : { background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }
                    }
                  >
                    {sub.completed
                      ? <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                      : <Circle size={16} className="shrink-0" style={{ color: 'var(--text-muted)' }} />
                    }
                    <span className="text-sm transition-all" style={{
                      color: sub.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: sub.completed ? 'line-through' : 'none',
                    }}>
                      {sub.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
