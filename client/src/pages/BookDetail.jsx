import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useReadingList } from '../context/ReadingListContext'
import { apiFetch } from '../lib/api'

const API = import.meta.env.VITE_API_URL

export default function BookDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [requesting, setRequesting] = useState(false)
  const [requestMsg, setRequestMsg] = useState('')
  const [requestErr, setRequestErr] = useState('')
  const { books, addBook, removeBook } = useReadingList()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    axios
      .get(`${API}/books/${id}`)
      .then((res) => {
        if (cancelled) return
        if (res.data) setBook(res.data)
        else setError("This book could not be found.")
      })
      .catch((err) => {
        if (cancelled) return
        setError(
          err.response?.status === 404
            ? 'This book could not be found.'
            : 'Could not load this book. Please try again.'
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const requestBorrow = async () => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { state: { from: `/books/${id}` } })
      return
    }
    setRequesting(true)
    setRequestMsg('')
    setRequestErr('')
    try {
      await apiFetch('/borrow-requests', {
        method: 'POST',
        body: { bookId: Number(id) },
        auth: true,
      })
      setRequestMsg('Request sent. A librarian will review it.')
    } catch (err) {
      setRequestErr(err.message)
    } finally {
      setRequesting(false)
    }
  }

  const genreName = typeof book?.genre === 'object' ? book.genre?.name : book?.genre
  const inList = book ? books.some((b) => (b.id ?? b._id) === book.id) : false

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link to="/" className="text-blue-600 hover:underline">← Back to catalog</Link>

      {loading && (
        <div className="mt-6 animate-pulse" aria-busy="true">
          <div className="mb-3 h-8 w-2/3 rounded bg-gray-200" />
          <div className="mb-2 h-4 w-1/3 rounded bg-gray-200" />
          <div className="h-24 w-full rounded bg-gray-200" />
        </div>
      )}

      {error && <p role="alert" className="mt-6 text-red-600">{error}</p>}

      {book && !loading && !error && (
        <article className="mt-6">
          <h1 className="text-3xl font-bold">{book.title}</h1>
          <p className="text-gray-600">by {book.author}</p>
          {genreName && <p className="mt-1 text-sm text-gray-500">{genreName}</p>}
          {book.isbn && <p className="mt-1 text-sm text-gray-500">ISBN: {book.isbn}</p>}
          {book.description && <p className="mt-4">{book.description}</p>}
          {typeof book.availableCopies === 'number' && (
            <p className="mt-2 text-sm text-gray-600">
              {book.availableCopies} of {book.totalCopies} copies available
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => (inList ? removeBook(book.id) : addBook(book))}
              className="rounded border px-4 py-2 hover:bg-gray-100"
            >
              {inList ? 'Remove from reading list' : 'Add to reading list'}
            </button>
            <button
              type="button"
              onClick={requestBorrow}
              disabled={requesting}
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            >
              {requesting ? 'Sending request…' : 'Request to borrow'}
            </button>
          </div>

          {requestMsg && (
            <p role="status" className="mt-3 text-green-700">
              {requestMsg} <Link to="/my-activity" className="underline">View my activity</Link>
            </p>
          )}
          {requestErr && <p role="alert" className="mt-3 text-red-600">{requestErr}</p>}
        </article>
      )}
    </main>
  )
}
