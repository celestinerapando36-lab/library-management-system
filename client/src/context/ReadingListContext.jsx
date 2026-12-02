import { createContext, useContext, useEffect, useReducer, useCallback, useState } from 'react'

const GUEST = 'guest'
const keyFor = (owner) => `readingList:${owner}`

function load(owner) {
  try {
    const raw = localStorage.getItem(keyFor(owner))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const id = action.payload.id ?? action.payload._id
      if (state.some((b) => (b.id ?? b._id) === id)) return state
      return [...state, action.payload]
    }
    case 'REMOVE_BOOK':
      return state.filter((b) => (b.id ?? b._id) !== action.payload)
    case 'CLEAR_LIST':
      return []
    case 'SET_LIST':
      return action.payload
    default:
      return state
  }
}

const ReadingListContext = createContext(null)

export function ReadingListProvider({ children }) {
  const [owner, setOwner] = useState(() => localStorage.getItem('userEmail') || GUEST)
  const [books, dispatch] = useReducer(readingListReducer, owner, load)

  useEffect(() => {
    try {
      localStorage.setItem(keyFor(owner), JSON.stringify(books))
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }, [books, owner])

  const addBook = useCallback((book) => dispatch({ type: 'ADD_BOOK', payload: book }), [])
  const removeBook = useCallback((id) => dispatch({ type: 'REMOVE_BOOK', payload: id }), [])
  const clearList = useCallback(() => dispatch({ type: 'CLEAR_LIST' }), [])

  // Stretch: merge the guest's list into the account's saved list on login
  const mergeGuestIntoAccount = useCallback(
    (email) => {
      const guestBooks = owner === GUEST ? books : load(GUEST)
      const merged = [...load(email)]
      guestBooks.forEach((b) => {
        const id = b.id ?? b._id
        if (!merged.some((m) => (m.id ?? m._id) === id)) merged.push(b)
      })
      localStorage.removeItem(keyFor(GUEST))
      setOwner(email)
      dispatch({ type: 'SET_LIST', payload: merged })
    },
    [owner, books]
  )

  const resetToGuest = useCallback(() => {
    setOwner(GUEST)
    dispatch({ type: 'SET_LIST', payload: load(GUEST) })
  }, [])

  const value = {
    books,
    count: books.length,
    addBook,
    removeBook,
    clearList,
    mergeGuestIntoAccount,
    resetToGuest,
  }

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext)
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>')
  return ctx
}
