'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'

export default function ProfilePage() {
  const router = useRouter()
  const params = useParams()
  const [profile, setProfile] = useState<any>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { router.push('/login'); return }
    setCurrentUser(JSON.parse(stored))
    fetchProfile()
  }, [params.id])

  async function fetchProfile() {
    try {
      const res = await fetch(`http://localhost:5000/api/users/${params.id}`)
      const data = await res.json()
      setProfile(data.user)
    } catch {} finally { setLoading(false) }
  }

  function memberSince(date: string) {
    return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>
  if (!profile) return <div className="min-h-screen flex items-center justify-center text-gray-400">User not found.</div>

  const isOwnProfile = currentUser?.id === profile.id

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🌏</span>
            <span className="font-bold text-gray-900">MyDesiKonnect</span>
          </Link>
          <Link href="/browse" className="text-sm text-gray-500 hover:text-gray-900">← Browse</Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Profile header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-2xl font-bold text-orange-600 flex-shrink-0">
              {profile.fullName?.[0] || '?'}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{profile.fullName}</h1>
                  <p className="text-gray-500 text-sm">{profile.city && `${profile.city}, `}{profile.country}</p>
                  <p className="text-gray-400 text-xs mt-1">Member since {memberSince(profile.createdAt)}</p>
                </div>
                {isOwnProfile && (
                  <Link href="/profile/edit" className="text-sm border border-gray-200 text-gray-600 px-4 py-2 rounded-xl hover:border-orange-300 hover:text-orange-600">
                    Edit profile
                  </Link>
                )}
              </div>

              {/* Trust badges */}
              <div className="flex gap-2 mt-3 flex-wrap">
                {profile.emailVerified && (
                  <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">✅ Email verified</span>
                )}
                {profile.idVerified && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium">🪪 ID verified</span>
                )}
                <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                  {{ SENDER: '📦 Sender', TRAVELER: '✈️ Traveler', BOTH: '🤝 Sender & Traveler', ADMIN: '⚙️ Admin' }[profile.role] || profile.role}
                </span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {profile.avgRating > 0 ? `${profile.avgRating.toFixed(1)}⭐` : '—'}
              </p>
              <p className="text-xs text-gray-500 mt-1">Average rating</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{profile.reviewCount}</p>
              <p className="text-xs text-gray-500 mt-1">Reviews</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {profile.role === 'SENDER' ? '📦' : profile.role === 'TRAVELER' ? '✈️' : '🤝'}
              </p>
              <p className="text-xs text-gray-500 mt-1">{profile.role}</p>
            </div>
          </div>

          {/* Bio */}
          {profile.bio && (
            <div className="mt-5 pt-5 border-t border-gray-100">
              <p className="text-sm text-gray-600 leading-relaxed">{profile.bio}</p>
            </div>
          )}
        </div>

        {/* Reviews */}
        {profile.reviewsReceived?.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Reviews ({profile.reviewsReceived.length})</h2>
            <div className="space-y-4">
              {profile.reviewsReceived.map((review: any) => (
                <div key={review.createdAt} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center text-xs font-medium text-orange-600">
                        {review.reviewer?.fullName?.[0] || '?'}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{review.reviewer?.fullName}</span>
                    </div>
                    <span className="text-sm">{'⭐'.repeat(review.rating)}</span>
                  </div>
                  {review.comment && <p className="text-sm text-gray-600 ml-9">{review.comment}</p>}
                  <p className="text-xs text-gray-400 ml-9 mt-1">
                    {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {profile.reviewsReceived?.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
            <p className="text-gray-400 text-sm">No reviews yet.</p>
          </div>
        )}
      </main>
    </div>
  )
}
