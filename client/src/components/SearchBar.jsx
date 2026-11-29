import { useState, useEffect } from 'react'

export default function SearchBar({ onSearch, delay = 400 }) {
  const [value, setValue] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => onSearch(value.trim()), delay)
    return () => clearTimeout(timer) // cleanup: cancel if the user keeps typing
  }, [value, delay, onSearch])

  return (
    <input
      type="search"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder="Search by title or author..."
      aria-label="Search books"
      className="min-w-[200px] flex-1 rounded border px-3 py-2"
    />
  )
}
