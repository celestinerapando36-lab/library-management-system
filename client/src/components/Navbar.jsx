import { Link, useNavigate } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

export default function Navbar() {
  const { count, resetToGuest } = useReadingList()
  const navigate = useNavigate()
  const loggedIn = Boolean(localStorage.getItem('token'))

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userEmail')
    resetToGuest()
    navigate('/login')
  }

  return (
    <nav className="flex items-center justify-between border-b px-6 py-3">
      <Link to="/" className="font-bold">Library</Link>
      <div className="flex items-center gap-4">
        <span aria-label={`${count} books in reading list`}>
          Reading list ({count})
        </span>
        <Link to="/book-space" className="text-blue-600 hover:underline">Book a space</Link>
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
