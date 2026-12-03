import { Routes, Route } from 'react-router-dom'
import { ReadingListProvider } from './context/ReadingListContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import LibrarianRoute from './components/LibrarianRoute'
import HomePage from './pages/HomePage'
import BookDetail from './pages/BookDetail'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SpaceBookingPage from './pages/SpaceBookingPage'
import MyActivityPage from './pages/MyActivityPage'
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage'
import AdminBookingsPage from './pages/AdminBookingsPage'

export default function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/book-space"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-activity"
          element={
            <ProtectedRoute>
              <MyActivityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/borrow-requests"
          element={
            <LibrarianRoute>
              <AdminBorrowRequestsPage />
            </LibrarianRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <LibrarianRoute>
              <AdminBookingsPage />
            </LibrarianRoute>
          }
        />
      </Routes>
    </ReadingListProvider>
  )
}
