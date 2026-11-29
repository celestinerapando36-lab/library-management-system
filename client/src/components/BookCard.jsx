import { Link } from 'react-router-dom'

export default function BookCard({ book }) {
  const genreName = typeof book.genre === 'object' ? book.genre?.name : book.genre

  return (
    <Link
      to={`/books/${book.id}`}
      className="block rounded border p-4 transition hover:shadow-md"
    >
      <h2 className="font-semibold">{book.title}</h2>
      <p className="text-sm text-gray-600">{book.author}</p>
      {genreName && <p className="mt-1 text-xs text-gray-500">{genreName}</p>}
    </Link>
  )
}
