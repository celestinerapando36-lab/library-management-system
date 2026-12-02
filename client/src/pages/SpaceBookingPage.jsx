import { useState } from 'react'
import { apiFetch } from '../lib/api'

const SPACES = [
  { id: 'study-room-1', name: 'Study Room 1' },
  { id: 'study-room-2', name: 'Study Room 2' },
  { id: 'meeting-room', name: 'Meeting Room' },
  { id: 'computer-lab', name: 'Computer Lab' },
]

const EMPTY = { space: '', date: '', startTime: '', endTime: '' }

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.')
      return
    }

    setLoading(true)
    try {
      await apiFetch('/bookings', { method: 'POST', body: form, auth: true })
      setSuccess('Your space is booked.')
      setForm(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">Book a space</h1>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        {success && <p role="status" className="text-green-700">{success}</p>}

        <label className="block">
          Space
          <select name="space" value={form.space} onChange={handleChange} required className="mt-1 w-full rounded border p-2">
            <option value="" disabled>Choose a space</option>
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>

        <label className="block">
          Date
          <input type="date" name="date" value={form.date} min={today} onChange={handleChange} required className="mt-1 w-full rounded border p-2" />
        </label>

        <label className="block">
          Start time
          <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required className="mt-1 w-full rounded border p-2" />
        </label>

        <label className="block">
          End time
          <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required className="mt-1 w-full rounded border p-2" />
        </label>

        <button type="submit" disabled={loading} className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50">
          {loading ? 'Booking…' : 'Book space'}
        </button>
      </form>
    </main>
  )
}
