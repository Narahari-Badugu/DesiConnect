'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Listing {
  id: string
  listingType: string
  originCity: string
  originCountry: string
  destCity: string
  destCountry: string
  travelDateFrom: string
  packageSize: string
  packageDescription: string
  status: string
  user: {
    id: string
    fullName: string
    avgRating: number
    reviewCount: number
    emailVerified: boolean
    idVerified: boolean
    city: string
  }
}

export default function BrowsePage() {
  const router = useRouter()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ type: '', originCountry: '', destCountry: '' })

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { router.push('/login'); return }
    fetchListings()
  }, [filter])

  async function fetchListings() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filter.type) params.set('type', filter.type)
      if (filter.originCountry) params.set('originCountry', filter.originCountry)
      if (filter.destCountry) params.set('destCountry', filter.destCountry)
      const res = await fetch(`http://localhost:5000/api/listings?${params}`)
      const data = await res.json()
      setListings(data.listings || [])
    } catch {
      setListings([])
    } finally {
      setLoading(false)
    }
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  function sizeLabel(size: string) {
    return { SMALL: '🤏 Small', MEDIUM: '📦 Medium', LARGE: '🧳 Large' }[size] || size
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🌏</span>
            <span className="font-bold text-gray-900">MyDesiKonnect</span>
          </Link>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900">← Dashboard</Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Browse listings</h1>
          <div className="flex gap-2">
            <Link href="/listings/new?type=package"
              className="text-sm bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-medium">
              + Post listing
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-6 flex flex-wrap gap-3">
          <select value={filter.type} onChange={e => setFilter(p => ({ ...p, type: e.target.value }))}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400">
            <option value="">All types</option>
            <option value="PACKAGE_REQUEST">📦 Package requests</option>
            <option value="TRAVEL_PLAN">✈️ Travel plans</option>
          </select>
          <select value={filter.originCountry} onChange={e => setFilter(p => ({ ...p, originCountry: e.target.value }))}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400">
            <option value="">From: Any</option>
            <option value="USA">🇺🇸 From USA</option>
            <option value="India">🇮🇳 From India</option>
          </select>
          <select value={filter.destCountry} onChange={e => setFilter(p => ({ ...p, destCountry: e.target.value }))}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400">
            <option value="">To: Any</option>
            <option value="India">🇮🇳 To India</option>
            <option value="USA">🇺🇸 To USA</option>
          </select>
          {(filter.type || filter.originCountry || filter.destCountry) && (
            <button onClick={() => setFilter({ type: '', originCountry: '', destCountry: '' })}
              className="px-4 py-2 text-sm text-gray-500 hover:text-gray-900 border border-gray-200 rounded-xl">
              Clear filters
            </button>
          )}
        </div>

        {/* Listings */}
        {loading ? (
          <div className="grid gap-4">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse">
                <div className="h-4 bg-gray-100 rounded w-1/3 mb-3"></div>
                <div className="h-3 bg-gray-100 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-gray-500 text-lg mb-2">No listings found</p>
            <p className="text-gray-400 text-sm mb-6">Be the first to post one!</p>
            <Link href="/listings/new?type=package"
              className="inline-block bg-orange-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-orange-600">
              Post a listing
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {listings.map(listing => (
              <Link key={listing.id} href={`/listings/${listing.id}`}
                className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-orange-300 hover:shadow-sm transition-all block">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        listing.listingType === 'PACKAGE_REQUEST'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {listing.listingType === 'PACKAGE_REQUEST' ? '📦 Package request' : '✈️ Travel plan'}
                      </span>
                      {listing.packageSize && (
                        <span className="text-xs text-gray-500">{sizeLabel(listing.packageSize)}</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {listing.originCity}, {listing.originCountry} → {listing.destCity}, {listing.destCountry}
                    </h3>
                    {listing.packageDescription && (
                      <p className="text-sm text-gray-500 mb-2 line-clamp-1">{listing.packageDescription}</p>
                    )}
                    <p className="text-xs text-gray-400">📅 {formatDate(listing.travelDateFrom)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-medium text-sm text-gray-900">{listing.user?.fullName}</p>
                    {listing.user?.avgRating > 0 && (
                      <p className="text-xs text-gray-500">⭐ {listing.user.avgRating.toFixed(1)} ({listing.user.reviewCount})</p>
                    )}
                    <div className="flex gap-1 justify-end mt-1">
                      {listing.user?.emailVerified && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">✓ Email</span>}
                      {listing.user?.idVerified && <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">✓ ID</span>}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
