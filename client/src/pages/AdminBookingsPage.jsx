import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'

// Times are stored and entered in UTC, so show them in UTC too
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { timeZone: 'UTC' })
const fmtTime = (d) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await apiFetch('/bookings/all', { auth: true })
      setBookings(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    setBusyId(id)
    setError('')
    try {
      await apiFetch(`/bookings/${id}/cancel`, { method: 'PATCH', auth: true })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Space bookings</h1>

      {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
      {loading && <p className="mt-4 text-gray-600">Loading bookings…</p>}
      {!loading && bookings.length === 0 && (
        <p className="mt-4 text-gray-600">No bookings yet.</p>
      )}

      {bookings.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2">Space</th>
                <th className="p-2">Booked by</th>
                <th className="p-2">Date</th>
                <th className="p-2">Time</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b align-top">
                  <td className="p-2">{b.space?.name}</td>
                  <td className="p-2">
                    {b.user?.name}
                    <div className="text-xs text-gray-500">{b.user?.email}</div>
                  </td>
                  <td className="p-2">{fmtDate(b.startTime)}</td>
                  <td className="p-2">{fmtTime(b.startTime)} to {fmtTime(b.endTime)}</td>
                  <td className="p-2">{b.status}</td>
                  <td className="p-2">
                    {b.status === 'CONFIRMED' && (
                      <button type="button" disabled={busyId === b.id} onClick={() => cancel(b.id)} className="rounded border px-2 py-1 hover:bg-gray-100 disabled:opacity-50">
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
