import { Navigate, useLocation } from 'react-router-dom'

export default function LibrarianRoute({ children }) {
  const location = useLocation()
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (role !== 'LIBRARIAN') {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <h1 className="text-2xl font-bold">Librarians only</h1>
        <p className="mt-2 text-gray-600">You do not have access to this page.</p>
      </main>
    )
  }
  return children
}
