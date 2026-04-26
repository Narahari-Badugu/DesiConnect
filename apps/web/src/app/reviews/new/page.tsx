'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

function ReviewForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const matchId = searchParams.get('matchId')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ matchId, rating, comment }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed to submit review.'); return }
      router.push('/messages')
    } catch {
      setError('Cannot connect to server.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <Link href="/messages" className="flex items-center gap-2">
            <span className="text-xl">🌏</span>
            <span className="font-bold text-gray-900">MyDesiKonnect</span>
          </Link>
          <Link href="/messages" className="text-sm text-gray-500">← Back</Link>
        </div>
      </nav>
      <main className="max-w-xl mx-auto px-6 py-10">
        <div className="bg-white rounded-2xl border border-gray-200 p-8">
          <div className="text-4xl mb-3">⭐</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Leave a review</h1>
          <p className="text-gray-500 text-sm mb-6">Your honest feedback helps build trust in the community.</p>

          {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" onClick={() => setRating(n)}
                    className={`text-3xl transition-transform hover:scale-110 ${n <= rating ? 'opacity-100' : 'opacity-30'}`}>
                    ⭐
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][rating]}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Comment (optional)</label>
              <textarea value={comment} onChange={e => setComment(e.target.value)} rows={4}
                placeholder="Tell others about your experience..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-2.5 rounded-xl text-sm">
              {loading ? 'Submitting...' : 'Submit review'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default function ReviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ReviewForm />
    </Suspense>
  )
}
