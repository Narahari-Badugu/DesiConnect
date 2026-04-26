'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', city: '', country: 'USA', role: 'BOTH' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  function handle(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Registration failed.'); return }
      setDone(true)
    } catch {
      setError('Cannot connect to server.')
    } finally {
      setLoading(false)
    }
  }

  if (done) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to the community!</h2>
        <p className="text-gray-500 mb-6">Account created successfully.</p>
        <Link href="/login" className="bg-orange-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm">Go to Sign in</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="text-3xl">🌏</span>
            <span className="font-bold text-xl text-gray-900">MyDesiKonnect</span>
          </Link>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Create your account</h1>
          {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">I want to…</label>
              <div className="grid grid-cols-3 gap-2">
                {[{ v: 'SENDER', e: '📦', l: 'Send packages' }, { v: 'TRAVELER', e: '✈️', l: 'Carry packages' }, { v: 'BOTH', e: '🤝', l: 'Both' }].map(o => (
                  <button key={o.v} type="button" onClick={() => setForm(p => ({ ...p, role: o.v }))}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-medium ${form.role === o.v ? 'border-orange-400 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600'}`}>
                    <span className="text-xl">{o.e}</span>{o.l}
                  </button>
                ))}
              </div>
            </div>
            {[
              { name: 'fullName', label: 'Full name', placeholder: 'Priya Sharma', type: 'text' },
              { name: 'email', label: 'Email address', placeholder: 'priya@example.com', type: 'email' },
              { name: 'password', label: 'Password (min 8 chars)', placeholder: '••••••••', type: 'password' },
              { name: 'city', label: 'City', placeholder: 'Dallas', type: 'text' },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                <input name={f.name} type={f.type} value={(form as any)[f.name]} onChange={handle} placeholder={f.placeholder}
                  required={f.name !== 'city'}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <select name="country" value={form.country} onChange={handle}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400">
                <option value="USA">🇺🇸 USA</option>
                <option value="India">🇮🇳 India</option>
                <option value="Canada">🇨🇦 Canada</option>
                <option value="UK">🇬🇧 UK</option>
              </select>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-2.5 rounded-xl text-sm">
              {loading ? 'Creating account...' : 'Create free account'}
            </button>
          </form>
          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">Already have an account? <Link href="/login" className="text-orange-500 font-medium">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
