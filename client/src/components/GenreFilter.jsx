import { useState, useEffect } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL

export default function GenreFilter({ value, onChange }) {
  const [genres, setGenres] = useState([])

  useEffect(() => {
    axios
      .get(`${API}/genres`)
      .then((res) => setGenres(res.data))
      .catch(() => setGenres([])) // filter simply shows "All genres" if this fails
  }, [])

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by genre"
      className="rounded border px-3 py-2"
    >
      <option value="">All genres</option>
      {genres.map((g) => (
        <option key={g.id} value={g.id}>
          {g.name}
        </option>
      ))}
    </select>
  )
}
