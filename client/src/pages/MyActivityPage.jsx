import { useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'

const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '-')
// Booking times are stored and entered in UTC, so show them in UTC too
const fmtDay = (d) => new Date(d).toLocaleDateString(undefined, { timeZone: 'UTC' })
const fmtTime = (d) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })

export default function MyActivityPage() {
  const [requests, setRequests] = useState([])
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      apiFetch('/borrow-requests', { auth: true }),
      apiFetch('/bookings', { auth: true }),
    ])
      .then(([r, b]) => {
        setRequests(r)
        setBookings(b)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const totalFines = requests.reduce((sum, r) => sum + (r.fineAmount || 0), 0)

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold">My activity</h1>

      {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
      {loading && <p className="mt-4 text-gray-600">Loading your activity…</p>}

      {!loading && !error && (
        <>
          <section className="mt-6">
            <h2 className="text-xl font-semibold">Borrow requests</h2>
            {totalFines > 0 && (
              <p className="mt-1 text-red-600">Total fines: {totalFines.toFixed(2)}</p>
            )}
            {requests.length === 0 ? (
              <p className="mt-2 text-gray-600">You have not requested any books yet.</p>
            ) : (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="p-2">Book</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Requested</th>
                      <th className="p-2">Due</th>
                      <th className="p-2">Returned</th>
                      <th className="p-2">Fine</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r.id} className="border-b">
                        <td className="p-2">{r.book?.title}</td>
                        <td className="p-2">{r.status}</td>
                        <td className="p-2">{fmt(r.requestedAt)}</td>
                        <td className="p-2">{fmt(r.dueDate)}</td>
                        <td className="p-2">{fmt(r.returnedAt)}</td>
                        <td className="p-2">{r.status === 'RETURNED' ? r.fineAmount.toFixed(2) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">Space bookings</h2>
            {bookings.length === 0 ? (
              <p className="mt-2 text-gray-600">You have no bookings yet.</p>
            ) : (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="p-2">Space</th>
                      <th className="p-2">Date</th>
                      <th className="p-2">Time</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id} className="border-b">
                        <td className="p-2">{b.space?.name}</td>
                        <td className="p-2">{fmtDay(b.startTime)}</td>
                        <td className="p-2">{fmtTime(b.startTime)} to {fmtTime(b.endTime)}</td>
                        <td className="p-2">{b.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}
