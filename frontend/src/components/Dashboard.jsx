
import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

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

  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  async function fetchTasks() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setTasks(data)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [user.id])

  function resetForm() {
    setTitle('')
    setDescription('')
    setPriority('Medium')
    setDueDate('')
    setStatus('Pending')
    setEditingId(null)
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

  const completedTasks = tasks.filter(
    task => task.status === 'Completed'
  ).length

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

    return (
      matchesSearch &&
      matchesPriority &&
      matchesStatus
    )
  })

  return (
    <div className="dashboard">
      <h1>Taskflow</h1>

      <h2>
        Welcome, {user.user_metadata?.full_name?.split(' ')[0] || user.email}!
      </h2>

      <button onClick={handleSignOut}>
        Sign out
      </button>

      <h2>Dashboard</h2>

      <p>Total tasks: {tasks.length}</p>
      <p>Completed: {completedTasks}</p>
      <p>Uncompleted: {tasks.length - completedTasks}</p>

      <h2>
        {editingId ? 'Edit task' : 'Create new task'}
      </h2>

      <form onSubmit={saveTask}>
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Task description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
        />

        <button type="submit" disabled={saving}>
          {saving
            ? 'Saving...'
            : editingId
              ? 'Save changes'
              : 'Add task'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h2>My tasks</h2>

      <div className="task-filters">
        <input
          type="search"
          placeholder="Search tasks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value)}
        >
          <option value="All">All priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <button onClick={clearFilters}>
          Clear filters
        </button>
      </div>

      <p>
        Showing {filteredTasks.length} of {tasks.length} tasks
      </p>

      {tasks.length === 0 && (
        <p>No tasks yet.</p>
      )}

      {tasks.length > 0 && filteredTasks.length === 0 && (
        <p>No tasks match your search or filters.</p>
      )}

      {filteredTasks.map(task => (
        <div key={task.id}>
          <h3>{task.title}</h3>

          <p>{task.description}</p>
          <p>Priority: {task.priority}</p>
          <p>Due date: {task.due_date || 'Not set'}</p>

          <label>Status: </label>

          <select
            value={task.status}
            onChange={e =>
              changeStatus(task.id, e.target.value)
            }
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <div>
            <button onClick={() => editTask(task)}>
              Edit
            </button>

            <button onClick={() => deleteTask(task.id)}>
              Delete
            </button>
          </div>

          <hr />
        </div>
      ))}
    </div>
  )
}
