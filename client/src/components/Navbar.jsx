import { Link, useNavigate } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

export default function Navbar() {
  const { count, resetToGuest } = useReadingList()
  const navigate = useNavigate()
  const loggedIn = Boolean(localStorage.getItem('token'))
  const isLibrarian = loggedIn && localStorage.getItem('role') === 'LIBRARIAN'

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('role')
    resetToGuest()
    navigate('/login')
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 border-b px-6 py-3">
      <Link to="/" className="font-bold">Library</Link>
      <div className="flex flex-wrap items-center gap-4">
        <span aria-label={`${count} books in reading list`}>
          Reading list ({count})
        </span>
        <Link to="/book-space" className="text-blue-600 hover:underline">Book a space</Link>
        {loggedIn && (
          <Link to="/my-activity" className="text-blue-600 hover:underline">My activity</Link>
        )}
        {isLibrarian && (
          <>
            <Link to="/admin/borrow-requests" className="text-blue-600 hover:underline">Borrow requests</Link>
            <Link to="/admin/bookings" className="text-blue-600 hover:underline">All bookings</Link>
          </>
        )}
        {loggedIn ? (
          <button type="button" onClick={logout} className="rounded border px-3 py-1 hover:bg-gray-100">
            Log out
          </button>
        ) : (
          <>
            <Link to="/login" className="text-blue-600 hover:underline">Log in</Link>
            <Link to="/register" className="text-blue-600 hover:underline">Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}
