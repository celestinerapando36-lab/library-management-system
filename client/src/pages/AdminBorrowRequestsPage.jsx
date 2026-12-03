import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'

const FILTERS = ['ALL', 'PENDING', 'APPROVED', 'RETURNED', 'REJECTED']

const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '-')

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await apiFetch('/borrow-requests', { auth: true })
      setRequests(data)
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

  const changeStatus = async (id, status) => {
    setBusyId(id)
    setError('')
    try {
      await apiFetch(`/borrow-requests/${id}`, {
        method: 'PATCH',
        body: { status },
        auth: true,
      })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const visible = filter === 'ALL' ? requests : requests.filter((r) => r.status === filter)
  const now = Date.now()

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-bold">Borrow requests</h1>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded border px-3 py-1 text-sm ${filter === f ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}
          >
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
      {loading && <p className="mt-4 text-gray-600">Loading requests…</p>}

      {!loading && visible.length === 0 && (
        <p className="mt-4 text-gray-600">No borrow requests match this filter.</p>
      )}

      {visible.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2">Book</th>
                <th className="p-2">Patron</th>
                <th className="p-2">Status</th>
                <th className="p-2">Requested</th>
                <th className="p-2">Due</th>
                <th className="p-2">Returned</th>
                <th className="p-2">Fine</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const overdue = r.status === 'APPROVED' && r.dueDate && new Date(r.dueDate).getTime() < now
                return (
                  <tr key={r.id} className="border-b align-top">
                    <td className="p-2">{r.book?.title}</td>
                    <td className="p-2">
                      {r.user?.name}
                      <div className="text-xs text-gray-500">{r.user?.email}</div>
                    </td>
                    <td className="p-2">
                      {r.status}
                      {overdue && <span className="ml-2 text-red-600">Overdue</span>}
                    </td>
                    <td className="p-2">{fmt(r.requestedAt)}</td>
                    <td className="p-2">{fmt(r.dueDate)}</td>
                    <td className="p-2">{fmt(r.returnedAt)}</td>
                    <td className="p-2">{r.status === 'RETURNED' ? r.fineAmount.toFixed(2) : '-'}</td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        {r.status === 'PENDING' && (
                          <>
                            <button type="button" disabled={busyId === r.id} onClick={() => changeStatus(r.id, 'APPROVED')} className="rounded border px-2 py-1 hover:bg-gray-100 disabled:opacity-50">
                              Approve
                            </button>
                            <button type="button" disabled={busyId === r.id} onClick={() => changeStatus(r.id, 'REJECTED')} className="rounded border px-2 py-1 hover:bg-gray-100 disabled:opacity-50">
                              Reject
                            </button>
                          </>
                        )}
                        {r.status === 'APPROVED' && (
                          <button type="button" disabled={busyId === r.id} onClick={() => changeStatus(r.id, 'RETURNED')} className="rounded border px-2 py-1 hover:bg-gray-100 disabled:opacity-50">
                            Mark returned
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
