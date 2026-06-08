'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import type { Task, FilterStatus, FilterPriority } from '@/types'
import {
  Plus, LogOut, Sparkles, Search, Filter,
  CheckCircle2, Clock, Circle, Trash2, ExternalLink,
  ChevronDown, LayoutDashboard, Loader2
} from 'lucide-react'

const statusConfig: Record<string, { label: string; className: string }> = {
  'todo': { label: 'To Do', className: 'badge-todo' },
  'in-progress': { label: 'In Progress', className: 'badge-in-progress' },
  'done': { label: 'Done', className: 'badge-done' },
}

const priorityConfig: Record<string, { label: string; className: string }> = {
  'low': { label: 'Low', className: 'badge-low' },
  'medium': { label: 'Medium', className: 'badge-medium' },
  'high': { label: 'High', className: 'badge-high' },
}

const statusIcons = {
  'todo': Circle,
  'in-progress': Clock,
  'done': CheckCircle2,
}

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()

  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [filterPriority, setFilterPriority] = useState<FilterPriority>('all')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string>('')

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setTasks(data as Task[])
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/login'); return }
      setUserEmail(user.email ?? '')
    })
    fetchTasks()
  }, [supabase, router, fetchTasks])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    await supabase.from('tasks').delete().eq('id', id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
    setDeletingId(null)
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description ?? '').toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority
    return matchesSearch && matchesStatus && matchesPriority
  })

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  }

  return (
    <div className="min-h-screen page-fade">
      {/* Sidebar / Top Nav */}
      <header className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between"
        style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Sparkles size={15} className="text-white" />
          </div>
          <span className="font-bold gradient-text">TaskAI</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-xs px-3 py-1 rounded-full"
            style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
            {userEmail}
          </span>
          <Link href="/tasks/new" className="btn-primary text-sm">
            <Plus size={15} /> New Task
          </Link>
          <button onClick={handleLogout} className="btn-secondary text-sm p-2.5" title="Sign out">
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <LayoutDashboard size={18} style={{ color: 'var(--text-muted)' }} />
            <h1 className="text-2xl font-bold">My Tasks</h1>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {tasks.length === 0 ? 'No tasks yet — create your first one!' : `${tasks.length} total task${tasks.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Status tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {(['all', 'todo', 'in-progress', 'done'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200"
              style={filterStatus === s
                ? { background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.35)' }
                : { background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)', border: '1px solid var(--border)' }
              }
            >
              {s === 'all' ? 'All' : statusConfig[s].label}
              <span className="text-xs px-1.5 py-0.5 rounded-full"
                style={{ background: 'rgba(255,255,255,0.08)' }}>
                {s === 'all' ? counts.all : counts[s]}
              </span>
            </button>
          ))}
        </div>

        {/* Search & Priority Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              id="task-search"
              type="text"
              placeholder="Search tasks…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input pl-10 w-full"
            />
          </div>
          <div className="relative">
            <Filter size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <select
              id="priority-filter"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as FilterPriority)}
              className="form-input pl-9 pr-8 appearance-none cursor-pointer min-w-[160px]"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          </div>
        </div>

        {/* Tasks List */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading tasks…</p>
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="glass-card p-16 text-center">
            <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
              <Sparkles size={28} style={{ color: '#818cf8' }} />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filters'}
            </h3>
            <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
              {tasks.length === 0
                ? 'Create your first task and let AI help you manage it.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
            {tasks.length === 0 && (
              <Link href="/tasks/new" className="btn-primary inline-flex">
                <Plus size={15} /> Create first task
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => {
              const StatusIcon = statusIcons[task.status] ?? Circle
              return (
                <div key={task.id} className="glass-card-hover p-5 flex items-start gap-4">
                  {/* Status icon */}
                  <div className="mt-0.5 shrink-0">
                    <StatusIcon
                      size={18}
                      className={
                        task.status === 'done' ? 'text-emerald-400'
                          : task.status === 'in-progress' ? 'text-amber-400'
                          : 'text-slate-500'
                      }
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <h2 className="font-semibold text-sm leading-snug truncate" style={{ color: 'var(--text-primary)' }}>
                        {task.title}
                      </h2>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={priorityConfig[task.priority]?.className ?? 'badge'}>
                          {priorityConfig[task.priority]?.label ?? task.priority}
                        </span>
                        <span className={statusConfig[task.status]?.className ?? 'badge'}>
                          {statusConfig[task.status]?.label ?? task.status}
                        </span>
                      </div>
                    </div>
                    {task.description && (
                      <p className="text-xs leading-relaxed line-clamp-2 mb-2" style={{ color: 'var(--text-muted)' }}>
                        {task.description}
                      </p>
                    )}
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {new Date(task.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/tasks/${task.id}`}
                      className="p-2 rounded-lg transition-colors"
                      style={{ color: 'var(--text-muted)' }}
                      title="View task">
                      <ExternalLink size={15} />
                    </Link>
                    <button
                      onClick={() => handleDelete(task.id)}
                      disabled={deletingId === task.id}
                      className="p-2 rounded-lg transition-colors"
                      style={{ color: 'var(--text-muted)' }}
                      title="Delete task"
                    >
                      {deletingId === task.id
                        ? <Loader2 size={15} className="animate-spin" />
                        : <Trash2 size={15} />
                      }
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
