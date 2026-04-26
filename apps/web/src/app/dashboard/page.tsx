'use client'
import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function DashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const justPosted = searchParams.get('posted') === 'true'
  const [user, setUser] = useState<any>(null)
  const [myListings, setMyListings] = useState<any[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { router.push('/login'); return }
    const u = JSON.parse(stored)
    setUser(u)
    fetchMyListings()
  }, [router])

  async function fetchMyListings() {
    try {
      const res = await fetch('http://localhost:5000/api/users/me/listings', { credentials: 'include' })
      const data = await res.json()
      setMyListings(data.listings || [])
    } catch {}
  }

  if (!user) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>

  const firstName = user.fullName.split(' ')[0]

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl">🌏</span>
            <span className="font-bold text-gray-900">MyDesiKonnect</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href={`/profile/${user.id}`} className="text-sm text-gray-500 hover:text-gray-900">My Profile</Link>
            <button onClick={() => { localStorage.removeItem('user'); router.push('/') }} className="text-sm text-gray-500 hover:text-gray-900">Sign out</button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {justPosted && (
          <div className="bg-green-50 border border-green-200 text-green-800 rounded-2xl px-5 py-4 mb-6 flex items-center gap-3">
            <span className="text-xl">🎉</span>
            <div>
              <p className="font-semibold">Listing posted!</p>
              <p className="text-sm text-green-600">Travelers on your route can now see it.</p>
            </div>
          </div>
        )}

        <div className="bg-gradient-to-r from-orange-500 to-orange-400 rounded-2xl p-6 text-white mb-8">
          <h1 className="text-2xl font-bold mb-1">Welcome back, {firstName}! 👋</h1>
          <p className="text-orange-100 text-sm">{user.city && `${user.city}, `}{user.country} · {user.emailVerified ? '✅ Email verified' : '⚠️ Verify your email'}</p>
        </div>

        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { href: '/listings/new?type=package', icon: '📦', title: 'Send a package', desc: 'Post a delivery request' },
            { href: '/listings/new?type=travel', icon: '✈️', title: "I'm traveling", desc: 'Share your travel plan' },
            { href: '/browse', icon: '🔍', title: 'Browse', desc: 'Find travelers & senders' },
            { href: '/messages', icon: '💬', title: 'Messages', desc: 'Chat with your matches' },
          ].map(item => (
            <Link key={item.href} href={item.href} className="bg-white rounded-2xl border border-gray-200 p-5 hover:border-orange-300 hover:shadow-sm transition-all group">
              <div className="text-2xl mb-2">{item.icon}</div>
              <h3 className="font-semibold text-gray-900 text-sm group-hover:text-orange-600">{item.title}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
            </Link>
          ))}
        </div>

        {myListings.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">My listings ({myListings.length})</h2>
            <div className="grid gap-3">
              {myListings.slice(0, 5).map((listing: any) => (
                <Link key={listing.id} href={`/listings/${listing.id}`} className="bg-white rounded-xl border border-gray-200 px-5 py-4 hover:border-orange-300 transition-all flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span>{listing.listingType === 'PACKAGE_REQUEST' ? '📦' : '✈️'}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{listing.originCity} → {listing.destCity}</p>
                      <p className="text-xs text-gray-400">{new Date(listing.travelDateFrom).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${listing.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : listing.status === 'MATCHED' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{listing.status}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Your profile</h2>
            <Link href="/profile/edit" className="text-sm text-orange-500 hover:text-orange-600">Edit</Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-center">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-2xl font-bold text-gray-900">{user.avgRating > 0 ? user.avgRating.toFixed(1) : '—'}</p>
              <p className="text-xs text-gray-500 mt-1">⭐ Rating</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-2xl font-bold text-gray-900">{user.reviewCount || 0}</p>
              <p className="text-xs text-gray-500 mt-1">Reviews</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-2xl font-bold text-gray-900">{myListings.length}</p>
              <p className="text-xs text-gray-500 mt-1">Listings</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>}>
      <DashboardContent />
    </Suspense>
  )
}
