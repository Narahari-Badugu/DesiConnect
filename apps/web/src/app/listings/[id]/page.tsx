'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'

export default function ListingDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [listing, setListing] = useState<any>(null)
  const [matches, setMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [connecting, setConnecting] = useState<string | null>(null)
  const [connected, setConnected] = useState<string | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { router.push('/login'); return }
    setUser(JSON.parse(stored))
    fetchListing()
  }, [params.id])

  async function fetchListing() {
    try {
      const res = await fetch(`http://localhost:5000/api/listings/${params.id}`)
      const data = await res.json()
      setListing(data.listing)
      fetchMatches()
    } catch { } finally { setLoading(false) }
  }

  async function fetchMatches() {
    try {
      const stored = localStorage.getItem('user')
      const userData = stored ? JSON.parse(stored) : null
      const res = await fetch(`http://localhost:5000/api/listings/matches/${params.id}`, {
        headers: { 'Authorization': `Bearer ${userData?.accessToken || ''}` },
        credentials: 'include',
      })
      const data = await res.json()
      setMatches(data.matches || [])
    } catch { }
  }

  async function sendRequest(travelerListingId: string) {
    setConnecting(travelerListingId)
    try {
      const stored = localStorage.getItem('user')
      const userData = stored ? JSON.parse(stored) : null
      await fetch('http://localhost:5000/api/matches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData?.accessToken || ''}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          senderListingId: listing.listingType === 'PACKAGE_REQUEST' ? listing.id : travelerListingId,
          travelerListingId: listing.listingType === 'TRAVEL_PLAN' ? listing.id : travelerListingId,
        }),
      })
      setConnected(travelerListingId)
    } catch { } finally { setConnecting(null) }
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>
  if (!listing) return <div className="min-h-screen flex items-center justify-center text-gray-400">Listing not found.</div>

  const isOwner = user?.id === listing.userId

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🌏</span>
            <span className="font-bold text-gray-900">MyDesiKonnect</span>
          </Link>
          <Link href="/browse" className="text-sm text-gray-500 hover:text-gray-900">← Browse</Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-6">
        {/* Main listing */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                listing.listingType === 'PACKAGE_REQUEST' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
              }`}>
                {listing.listingType === 'PACKAGE_REQUEST' ? '📦 Package request' : '✈️ Travel plan'}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              {listing.originCity}, {listing.originCountry} → {listing.destCity}, {listing.destCountry}
            </h1>
            <p className="text-gray-500 text-sm mb-4">📅 {formatDate(listing.travelDateFrom)}
              {listing.travelDateTo && ` – ${formatDate(listing.travelDateTo)}`}
            </p>

            {listing.packageSize && (
              <div className="mb-3">
                <span className="text-sm text-gray-500">Package size: </span>
                <span className="text-sm font-medium text-gray-900">
                  {{ SMALL: '🤏 Small (fits in a bag)', MEDIUM: '📦 Medium (shoebox)', LARGE: '🧳 Large (suitcase item)' }[listing.packageSize] || listing.packageSize}
                </span>
              </div>
            )}

            {listing.packageDescription && (
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3">{listing.packageDescription}</p>
              </div>
            )}

            {listing.specialInstructions && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Special instructions</p>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3">{listing.specialInstructions}</p>
              </div>
            )}
          </div>

          {/* Matches */}
          {!isOwner && matches.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">
                {listing.listingType === 'PACKAGE_REQUEST' ? '✈️ Travelers on this route' : '📦 Senders on this route'} ({matches.length})
              </h2>
              <div className="space-y-3">
                {matches.map(match => (
                  <div key={match.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
                    <div>
                      <p className="font-medium text-sm text-gray-900">{match.user?.fullName}</p>
                      <p className="text-xs text-gray-500">
                        {match.user?.avgRating > 0 ? `⭐ ${match.user.avgRating.toFixed(1)} (${match.user.reviewCount} reviews)` : 'New member'}
                        {match.user?.emailVerified && ' · ✅ Verified'}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">📅 {formatDate(match.travelDateFrom)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/profile/${match.user?.id}`}
                        className="text-xs border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:border-gray-300">
                        Profile
                      </Link>
                      <button
                        onClick={() => sendRequest(match.id)}
                        disabled={!!connecting || connected === match.id}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                          connected === match.id
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-500 hover:bg-orange-600 text-white'
                        }`}>
                        {connected === match.id ? '✅ Requested' : connecting === match.id ? '...' : 'Connect'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isOwner && matches.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
              <p className="text-gray-400 text-sm">No matches found yet on this route. Check back soon!</p>
            </div>
          )}
        </div>

        {/* Poster profile */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Posted by</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-lg">
                {listing.user?.fullName?.[0] || '?'}
              </div>
              <div>
                <p className="font-medium text-sm text-gray-900">{listing.user?.fullName}</p>
                <p className="text-xs text-gray-500">{listing.user?.city}</p>
              </div>
            </div>
            {listing.user?.avgRating > 0 && (
              <p className="text-sm text-gray-600 mb-2">⭐ {listing.user.avgRating.toFixed(1)} ({listing.user.reviewCount} reviews)</p>
            )}
            <div className="flex gap-1 flex-wrap mb-3">
              {listing.user?.emailVerified && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">✅ Email verified</span>}
              {listing.user?.idVerified && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">🪪 ID verified</span>}
            </div>
            {!isOwner && (
              <Link href={`/profile/${listing.user?.id}`}
                className="block text-center text-sm border border-gray-200 text-gray-600 px-4 py-2 rounded-xl hover:border-orange-300 hover:text-orange-600 transition-colors">
                View full profile
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
