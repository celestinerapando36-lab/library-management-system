import { useState, useEffect } from 'react'
import axios from 'axios'
import BookCard from './BookCard'

const API = import.meta.env.VITE_API_URL

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded border p-4">
      <div className="mb-3 h-5 w-3/4 rounded bg-gray-200" />
      <div className="mb-2 h-4 w-1/2 rounded bg-gray-200" />
      <div className="h-3 w-1/4 rounded bg-gray-200" />
    </div>
  )
}

export default function BookGrid({ genreId, search, sortBy = 'title' }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false // ignore stale responses when filters change quickly
    setLoading(true)
    setError(null)

    axios
      .get(`${API}/books`, {
        params: {
          genreId: genreId || undefined,
          search: search || undefined,
          limit: 100,
        },
      })
      .then((res) => {
        if (!cancelled) setBooks(res.data)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load books. Check that the server is running and try again.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [genreId, search])

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {Array.from({ length: 6 }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return <p role="alert" className="text-red-600">{error}</p>
  }

  if (books.length === 0) {
    return <p className="text-gray-600">No books match your search. Try a different title, author, or genre.</p>
  }

  const sorted = [...books].sort((a, b) =>
    String(a[sortBy] ?? '').localeCompare(String(b[sortBy] ?? ''))
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {sorted.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  )
}
