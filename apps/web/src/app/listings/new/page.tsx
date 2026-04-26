'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function PostListingForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const typeParam = searchParams.get('type')
  const isPackage = typeParam === 'package'

  const [form, setForm] = useState({
    listingType: isPackage ? 'PACKAGE_REQUEST' : 'TRAVEL_PLAN',
    originCity: '',
    originCountry: 'USA',
    destCity: '',
    destCountry: 'India',
    travelDateFrom: '',
    travelDateTo: '',
    packageSize: 'MEDIUM',
    packageDescription: '',
    specialInstructions: '',
    safetyAcknowledged: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { router.push('/login'); return }
    setUser(JSON.parse(stored))
  }, [router])

  function handle(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const target = e.target
    const value = target instanceof HTMLInputElement && target.type === 'checkbox'
      ? (target as HTMLInputElement).checked
      : target.value
    setForm(p => ({ ...p, [target.name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.safetyAcknowledged) {
      setError('You must acknowledge the safety rules before posting.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const stored = localStorage.getItem('user')
      const userData = stored ? JSON.parse(stored) : null
      const res = await fetch('http://localhost:5000/api/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData?.accessToken || ''}`,
        },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed to post listing.'); return }
      router.push('/dashboard?posted=true')
    } catch {
      setError('Cannot connect to server.')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🌏</span>
            <span className="font-bold text-gray-900">MyDesiKonnect</span>
          </Link>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900">← Back</Link>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-6 py-10">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          <div className="text-3xl mb-2">{isPackage ? '📦' : '✈️'}</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            {isPackage ? 'Post a package request' : 'Post your travel plan'}
          </h1>
          <p className="text-gray-500 text-sm mb-6">
            {isPackage
              ? 'Tell travelers what you need delivered and when.'
              : 'Share your travel plans and help the community carry what matters.'}
          </p>

          {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Route */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Route</label>
              <div className="grid grid-cols-2 gap-3 mb-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">From city</label>
                  <input name="originCity" value={form.originCity} onChange={handle} required placeholder="Dallas"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">From country</label>
                  <select name="originCountry" value={form.originCountry} onChange={handle}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400">
                    <option value="USA">🇺🇸 USA</option>
                    <option value="India">🇮🇳 India</option>
                    <option value="Canada">🇨🇦 Canada</option>
                    <option value="UK">🇬🇧 UK</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">To city</label>
                  <input name="destCity" value={form.destCity} onChange={handle} required placeholder="Mumbai"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">To country</label>
                  <select name="destCountry" value={form.destCountry} onChange={handle}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400">
                    <option value="India">🇮🇳 India</option>
                    <option value="USA">🇺🇸 USA</option>
                    <option value="Canada">🇨🇦 Canada</option>
                    <option value="UK">🇬🇧 UK</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {isPackage ? 'Needed by (from)' : 'Travel date'}
                </label>
                <input type="date" name="travelDateFrom" value={form.travelDateFrom} onChange={handle} required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Flexible until (optional)</label>
                <input type="date" name="travelDateTo" value={form.travelDateTo} onChange={handle}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
            </div>

            {/* Package size */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {isPackage ? 'Package size' : 'Available space'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'SMALL', emoji: '🤏', label: 'Small', desc: 'Fits in a bag' },
                  { value: 'MEDIUM', emoji: '📦', label: 'Medium', desc: 'Shoebox size' },
                  { value: 'LARGE', emoji: '🧳', label: 'Large', desc: 'Suitcase item' },
                ].map(s => (
                  <button key={s.value} type="button" onClick={() => setForm(p => ({ ...p, packageSize: s.value }))}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-medium transition-all ${
                      form.packageSize === s.value ? 'border-orange-400 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}>
                    <span className="text-xl">{s.emoji}</span>
                    <span>{s.label}</span>
                    <span className="text-gray-400 font-normal">{s.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isPackage ? 'What needs to be delivered?' : 'What can you carry?'}
              </label>
              <textarea name="packageDescription" value={form.packageDescription} onChange={handle} rows={3}
                placeholder={isPackage
                  ? 'e.g. Dry snacks, spices, a small kurta, vitamins. Sealed packaging.'
                  : 'e.g. I have space for 1 medium bag. Flying direct Dallas to Mumbai.'}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
            </div>

            {/* Special instructions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Special instructions (optional)</label>
              <textarea name="specialInstructions" value={form.specialInstructions} onChange={handle} rows={2}
                placeholder="e.g. Can meet at DFW airport. Need handover before 5pm."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
            </div>

            {/* Safety acknowledgment */}
            <div className="bg-red-50 border border-red-100 rounded-xl p-4">
              <h3 className="font-semibold text-red-800 text-sm mb-2">🚫 Safety acknowledgment (required)</h3>
              <p className="text-xs text-red-600 mb-3">By posting, you confirm this package does NOT contain:</p>
              <ul className="text-xs text-red-600 space-y-1 mb-3">
                {['Cash, jewelry, or gold', 'Prescription medications without documentation',
                  'Narcotics or controlled substances', 'Firearms or weapons of any kind',
                  'Counterfeit goods', 'Anything over customs declaration limits'].map(item => (
                  <li key={item} className="flex items-start gap-1.5"><span>•</span>{item}</li>
                ))}
              </ul>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" name="safetyAcknowledged" checked={form.safetyAcknowledged}
                  onChange={handle} className="mt-0.5 accent-orange-500" />
                <span className="text-xs text-red-700 font-medium">
                  I confirm this listing complies with all safety rules and customs laws.
                </span>
              </label>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-3 rounded-xl text-sm transition-colors">
              {loading ? 'Posting...' : (isPackage ? '📦 Post package request' : '✈️ Post travel plan')}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default function NewListingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <PostListingForm />
    </Suspense>
  )
}
