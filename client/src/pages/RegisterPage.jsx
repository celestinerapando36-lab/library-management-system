import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../lib/api'
import { useReadingList } from '../context/ReadingListContext'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { mergeGuestIntoAccount } = useReadingList()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiFetch('/auth/register', { method: 'POST', body: form })
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('userEmail', form.email)
      localStorage.setItem('role', data.user?.role ?? 'PATRON')
      mergeGuestIntoAccount(form.email)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">Create an account</h1>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <label className="block">
          Name
          <input type="text" name="name" value={form.name} onChange={handleChange} required autoComplete="name" className="mt-1 w-full rounded border p-2" />
        </label>
        <label className="block">
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" className="mt-1 w-full rounded border p-2" />
        </label>
        <label className="block">
          Password
          <input type="password" name="password" value={form.password} onChange={handleChange} required autoComplete="new-password" className="mt-1 w-full rounded border p-2" />
        </label>
        <button type="submit" disabled={loading} className="w-full rounded bg-blue-600 p-2 text-white disabled:opacity-50">
          {loading ? 'Creating account…' : 'Register'}
        </button>
        <p>Already registered? <Link to="/login" className="text-blue-600 hover:underline">Log in</Link></p>
      </form>
    </main>
  )
}
