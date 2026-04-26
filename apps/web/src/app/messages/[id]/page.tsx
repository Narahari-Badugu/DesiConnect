'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'

export default function MessageThreadPage() {
  const router = useRouter()
  const params = useParams()
  const [messages, setMessages] = useState<any[]>([])
  const [match, setMatch] = useState<any>(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (!stored) { router.push('/login'); return }
    setCurrentUser(JSON.parse(stored))
    fetchMessages()
    const interval = setInterval(fetchMessages, 5000) // poll every 5s
    return () => clearInterval(interval)
  }, [params.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchMessages() {
    try {
      const res = await fetch(`http://localhost:5000/api/messages/${params.id}`, { credentials: 'include' })
      const data = await res.json()
      setMessages(data.messages || [])
      setMatch(data.match)
    } catch {} finally { setLoading(false) }
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    setSending(true)
    try {
      await fetch(`http://localhost:5000/api/messages/${params.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content: text.trim() }),
      })
      setText('')
      fetchMessages()
    } catch {} finally { setSending(false) }
  }

  async function updateStatus(status: string) {
    await fetch(`http://localhost:5000/api/matches/${params.id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    })
    fetchMessages()
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex-shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/messages" className="flex items-center gap-2">
            <span className="text-gray-500">←</span>
            <span className="font-bold text-gray-900">Messages</span>
          </Link>
          {match && (
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                match.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                match.status === 'DELIVERED' ? 'bg-blue-100 text-blue-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>{match.status}</span>
            </div>
          )}
        </div>
      </nav>

      {/* Match info bar */}
      {match && (
        <div className="bg-orange-50 border-b border-orange-100 px-6 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <p className="text-sm text-orange-800 font-medium">
              {match.senderListing?.originCity} → {match.senderListing?.destCity}
            </p>
            <div className="flex gap-2">
              {match.status === 'PENDING' && (
                <>
                  <button onClick={() => updateStatus('ACCEPTED')}
                    className="text-xs bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600">
                    ✅ Accept
                  </button>
                  <button onClick={() => updateStatus('DECLINED')}
                    className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded-lg hover:bg-red-200">
                    Decline
                  </button>
                </>
              )}
              {match.status === 'ACCEPTED' && (
                <button onClick={() => updateStatus('DELIVERED')}
                  className="text-xs bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600">
                  📦 Mark Delivered
                </button>
              )}
              {match.status === 'DELIVERED' && (
                <Link href={`/reviews/new?matchId=${params.id}`}
                  className="text-xs bg-orange-500 text-white px-3 py-1 rounded-lg hover:bg-orange-600">
                  ⭐ Leave Review
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 max-w-3xl mx-auto w-full">
        {messages.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400">No messages yet. Say hello!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg: any) => {
              const isMe = msg.senderId === currentUser?.id
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                    isMe ? 'bg-orange-500 text-white rounded-br-sm' : 'bg-white border border-gray-200 text-gray-900 rounded-bl-sm'
                  }`}>
                    <p>{msg.content}</p>
                    <p className={`text-xs mt-1 ${isMe ? 'text-orange-200' : 'text-gray-400'}`}>
                      {new Date(msg.sentAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-100 px-6 py-4 flex-shrink-0">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={sendMessage} className="flex gap-3">
            <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..."
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            <button type="submit" disabled={sending || !text.trim()}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
