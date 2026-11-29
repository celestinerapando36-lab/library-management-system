import { useState } from 'react'
import BookGrid from '../components/BookGrid'
import SearchBar from '../components/SearchBar'
import GenreFilter from '../components/GenreFilter'

export default function HomePage() {
  // Shared filter state lives here and is passed down.
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [sortBy, setSortBy] = useState('title') // stretch

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Library Catalog</h1>

      <div className="mb-6 flex flex-wrap gap-3">
        <SearchBar onSearch={setSearch} />
        <GenreFilter value={genreId} onChange={setGenreId} />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort books"
          className="rounded border px-3 py-2"
        >
          <option value="title">Sort by title</option>
          <option value="author">Sort by author</option>
        </select>
      </div>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </main>
  )
}
