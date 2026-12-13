
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabase'
import {
  Check,
  LayoutDashboard,
  ListTodo,
  List,
  Plus,
  Search,
  CalendarDays,
  Clock,
  ChartNoAxesColumn,
  LogOut,
  Pencil,
  Trash2,
  X,
  CircleCheck
} from 'lucide-react'

export default function Dashboard({ user }) {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')
  const [status, setStatus] = useState('Pending')
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [activePage, setActivePage] = useState('dashboard')
  const [showForm, setShowForm] = useState(false)

  const fullName =
    user.user_metadata?.full_name || user.email || 'User'

  const firstName = fullName.split(' ')[0]

  const initials = fullName
    .split(' ')
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('')

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

  const hour = new Date().getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 18
        ? 'Good afternoon'
        : 'Good evening'

  const fetchTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setTasks(data || [])
    }

    setLoading(false)
  }, [user.id])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  function resetForm() {
    setTitle('')
    setDescription('')
    setPriority('Medium')
    setDueDate('')
    setStatus('Pending')
    setEditingId(null)
  }

  function openNewTask() {
    resetForm()
    setError('')
    setShowForm(true)
  }

  function closeForm() {
    if (saving) return
    resetForm()
    setError('')
    setShowForm(false)
  }

  async function saveTask(e) {
    e.preventDefault()
    setError('')

    if (!title.trim()) {
      setError('Task title is required.')
      return
    }

    setSaving(true)

    const taskData = {
      title: title.trim(),
      description,
      priority,
      status,
      due_date: dueDate || null
    }

    let result

    if (editingId) {
      result = await supabase
        .from('tasks')
        .update(taskData)
        .eq('id', editingId)
        .eq('user_id', user.id)
    } else {
      result = await supabase
        .from('tasks')
        .insert({
          ...taskData,
          user_id: user.id
        })
    }

    if (result.error) {
      setError(result.error.message)
      setSaving(false)
      return
    }

    resetForm()
    setShowForm(false)
    await fetchTasks()
    setSaving(false)
  }

  function editTask(task) {
    setEditingId(task.id)
    setTitle(task.title)
    setDescription(task.description || '')
    setPriority(task.priority)
    setDueDate(task.due_date || '')
    setStatus(task.status)
    setError('')
    setShowForm(true)
  }

  async function deleteTask(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    setError('')

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setError(error.message)
      return
    }

    if (editingId === id) {
      resetForm()
      setShowForm(false)
    }

    await fetchTasks()
  }

  async function changeStatus(id, newStatus) {
    setError('')

    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setError(error.message)
      return
    }

    if (editingId === id) {
      setStatus(newStatus)
    }

    await fetchTasks()
  }

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setError(error.message)
    }
  }

  function clearFilters() {
    setSearch('')
    setPriorityFilter('All')
    setStatusFilter('All')
  }

  function formatDate(date) {
    if (!date) return 'Not set'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric'
      }
    )
  }

  const completedTasks = tasks.filter(
    task => task.status === 'Completed'
  ).length

  const inProgressTasks = tasks.filter(
    task => task.status === 'In Progress'
  ).length

  const uncompletedTasks = tasks.length - completedTasks

  const completionRate = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const filteredTasks = tasks.filter(task => {
    const searchText = search.trim().toLowerCase()

    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      (task.description || '')
        .toLowerCase()
        .includes(searchText)

    const matchesPriority =
      priorityFilter === 'All' ||
      task.priority === priorityFilter

    const matchesStatus =
      statusFilter === 'All' ||
      task.status === statusFilter

    return matchesSearch && matchesPriority && matchesStatus
  })

  const statistics = [
    {
      label: 'Total tasks',
      value: tasks.length,
      description: 'In your personal list',
      icon: List,
      color: 'blue'
    },
    {
      label: 'Completed',
      value: completedTasks,
      description: `${completionRate}% completion rate`,
      icon: Check,
      color: 'green'
    },
    {
      label: 'In progress',
      value: inProgressTasks,
      description: 'Keep up the momentum',
      icon: ChartNoAxesColumn,
      color: 'purple'
    },
    {
      label: 'Uncompleted',
      value: uncompletedTasks,
      description: 'Needs your attention',
      icon: Clock,
      color: 'orange'
    }
  ]

  return (
    <div className="taskflow-layout">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Check size={24} />
          </div>

          <span>
            task<span className="brand-blue">flow</span>
          </span>
        </div>

        <div className="sidebar-label">MY SPACE</div>

        <nav className="sidebar-nav">

          <button
            className={`nav-item ${
              activePage === 'dashboard' ? 'active' : ''
            }`}
            onClick={() => setActivePage('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>

          <button
            className={`nav-item ${
              activePage === 'tasks' ? 'active' : ''
            }`}
            onClick={() => setActivePage('tasks')}
          >
            <ListTodo size={20} />
            <span>My tasks</span>
            <span className="nav-count">{tasks.length}</span>
          </button>

        </nav>

        <div className="sidebar-bottom">

          <button
            className="sign-out-button"
            onClick={handleSignOut}
          >
            <LogOut size={20} />
            Sign out
          </button>

          <div className="user-profile">

            <div className="user-avatar">
              {initials}
            </div>

            <div className="user-info">
              <strong>{fullName}</strong>
              <span title={user.email}>{user.email}</span>
            </div>

          </div>

        </div>

      </aside>

      <main className="main-content">

        <header className="dashboard-header">

          <div>
            <p className="current-date">{currentDate}</p>

            <h1>
              {activePage === 'dashboard'
                ? `${greeting}, ${firstName}`
                : 'My tasks'}
            </h1>

            <p className="header-description">
              {activePage === 'dashboard'
                ? "Here's what's happening with your tasks today."
                : 'Organize and manage your personal tasks.'}
            </p>
          </div>

          <button
            className="primary-button"
            onClick={openNewTask}
          >
            <Plus size={20} />
            Add task
          </button>

        </header>

        {activePage === 'dashboard' && (
          <section className="statistics-grid">

            {statistics.map(stat => {
              const Icon = stat.icon

              return (
                <article
                  className="stat-card"
                  key={stat.label}
                >
                  <div className={`stat-icon ${stat.color}`}>
                    <Icon size={22} />
                  </div>

                  <div className="stat-value">
                    {loading ? '—' : stat.value}
                  </div>

                  <div className="stat-label">
                    {stat.label}
                  </div>

                  <div className="stat-description">
                    {stat.description}
                  </div>
                </article>
              )
            })}

          </section>
        )}

        {error && !showForm && (
          <div className="error-message">{error}</div>
        )}

        <section className="tasks-panel">

          <div className="tasks-panel-header">

            <div>
              <h2>Your tasks</h2>
              <p>{filteredTasks.length} tasks shown</p>
            </div>

            <div className="task-filters">

              <div className="search-box">
                <Search size={18} />

                <input
                  type="search"
                  placeholder="Search tasks..."
                  aria-label="Search tasks"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All status</option>
                <option value="Pending">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
              >
                <option value="All">All priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              {(search ||
                priorityFilter !== 'All' ||
                statusFilter !== 'All') && (
                <button
                  className="clear-filters"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}

            </div>

          </div>

          <div className="table-wrapper">

            <table className="tasks-table">

              <thead>
                <tr>
                  <th>TASK</th>
                  <th>DUE DATE</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {filteredTasks.map(task => (
                  <tr key={task.id}>

                    <td>
                      <div
                        className={`task-title ${
                          task.status === 'Completed'
                            ? 'task-completed'
                            : ''
                        }`}
                      >
                        {task.title}
                      </div>

                      <div className="task-description">
                        {task.description}
                      </div>
                    </td>

                    <td>
                      <div className="task-date">
                        <CalendarDays size={16} />
                        {formatDate(task.due_date)}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`priority-badge ${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <select
                        aria-label={`Status of ${task.title}`}
                        className={`status-badge ${task.status
                          .toLowerCase()
                          .replaceAll(' ', '-')}`}
                        value={task.status}
                        onChange={e =>
                          changeStatus(task.id, e.target.value)
                        }
                      >
                        <option value="Pending">To Do</option>
                        <option value="In Progress">
                          In Progress
                        </option>
                        <option value="Completed">
                          Completed
                        </option>
                      </select>
                    </td>

                    <td>
                      <div className="task-actions">

                        <button
                          className="icon-button edit-button"
                          title="Edit task"
                          aria-label={`Edit ${task.title}`}
                          onClick={() => editTask(task)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="icon-button delete-button"
                          title="Delete task"
                          aria-label={`Delete ${task.title}`}
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

          {loading && (
            <div className="empty-state">
              <p>Loading tasks...</p>
            </div>
          )}

          {!loading && !error && tasks.length === 0 && (
            <div className="empty-state">
              <CircleCheck size={42} />
              <h3>No tasks yet</h3>
              <p>Create your first task and get organized.</p>

              <button
                className="primary-button"
                onClick={openNewTask}
              >
                <Plus size={18} />
                Add task
              </button>
            </div>
          )}

          {!loading &&
            tasks.length > 0 &&
            filteredTasks.length === 0 && (
              <div className="empty-state">
                <Search size={40} />
                <h3>No tasks found</h3>
                <p>No tasks match your search or filters.</p>

                <button
                  className="secondary-button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            )}

        </section>

      </main>

      {showForm && (
        <div className="modal-overlay">

          <div
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >

            <div className="modal-header">

              <div>
                <h2 id="task-modal-title">
                  {editingId ? 'Edit task' : 'Create new task'}
                </h2>

                <p>
                  {editingId
                    ? 'Update your task details.'
                    : 'Add a new task to your personal list.'}
                </p>
              </div>

              <button
                className="icon-button"
                aria-label="Close"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={22} />
              </button>

            </div>

            <form className="task-form" onSubmit={saveTask}>

              <div className="form-group">
                <label htmlFor="task-title">Task title</label>

                <input
                  id="task-title"
                  type="text"
                  placeholder="Enter task title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-description">
                  Description
                </label>

                <textarea
                  id="task-description"
                  placeholder="Add a description..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="form-row">

                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>

                  <select
                    id="task-priority"
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-status">Status</label>

                  <select
                    id="task-status"
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                  >
                    <option value="Pending">To Do</option>
                    <option value="In Progress">
                      In Progress
                    </option>
                    <option value="Completed">
                      Completed
                    </option>
                  </select>
                </div>

              </div>

              <div className="form-group">
                <label htmlFor="task-due-date">Due date</label>

                <input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                />
              </div>

              {error && (
                <div className="error-message">{error}</div>
              )}

              <div className="modal-footer">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Save changes'
                      : 'Create task'}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  )
}
