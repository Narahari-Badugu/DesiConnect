'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function MessagesPage() {
  const router = useRouter()
  const [matches, setMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { router.push('/login'); return }
    fetchMatches()
  }, [])

  async function fetchMatches() {
    try {
      const stored = localStorage.getItem('user')
      const userData = stored ? JSON.parse(stored) : null
      const res = await fetch('http://localhost:5000/api/matches', {
        headers: { 'Authorization': `Bearer ${userData?.accessToken || ''}` },
        credentials: 'include',
      })
      const data = await res.json()
      setMatches(data.matches || [])
    } catch { } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🌏</span>
            <span className="font-bold text-gray-900">MyDesiKonnect</span>
          </Link>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900">← Dashboard</Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Messages</h1>

        {loading ? (
          <div className="space-y-3">
            {[1,2].map(i => <div key={i} className="bg-white rounded-2xl border border-gray-200 p-5 animate-pulse h-20"></div>)}
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">💬</div>
            <p className="text-gray-500 text-lg mb-2">No messages yet</p>
            <p className="text-gray-400 text-sm mb-6">Connect with a sender or traveler to start chatting</p>
            <Link href="/browse" className="inline-block bg-orange-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-orange-600">
              Browse listings
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map(match => (
              <Link key={match.id} href={`/messages/${match.id}`}
                className="bg-white rounded-2xl border border-gray-200 p-5 hover:border-orange-300 hover:shadow-sm transition-all block">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{match.otherUser?.fullName || 'Community member'}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {match.senderListing?.originCity} → {match.senderListing?.destCity}
                    </p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    match.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                    match.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                    match.status === 'DELIVERED' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {match.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
