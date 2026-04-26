import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-white font-sans">

      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌏</span>
          <span className="font-bold text-xl text-gray-900">MyDesiKonnect</span>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50">
            Sign in
          </Link>
          <Link href="/register" className="px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg">
            Join free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 py-20 max-w-4xl mx-auto">
        <div className="inline-block bg-orange-50 border border-orange-200 text-orange-700 text-sm px-4 py-1 rounded-full mb-6">
          🇮🇳 Trusted by the Desi diaspora
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-4 leading-tight">
          Carry what matters.<br />
          <span className="text-orange-500">Connect who cares.</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Send packages between India and the USA through verified community travelers.
          No more random WhatsApp groups.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/register?type=sender" className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl text-base">
            📦 I need to send a package
          </Link>
          <Link href="/register?type=traveler" className="px-8 py-3 bg-white hover:bg-gray-50 text-gray-900 font-semibold rounded-xl text-base border border-gray-200">
            ✈️ I am traveling to India
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-4">Free to join · No credit card needed</p>
      </section>

      {/* Stats */}
      <section className="bg-gray-50 border-y border-gray-100 py-10">
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-4 text-center px-6">
          {[
            { n: '500+', label: 'Verified members' },
            { n: '200+', label: 'Deliveries completed' },
            { n: '4.9★', label: 'Average trust rating' },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-bold text-gray-900">{s.n}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: '1', icon: '📝', title: 'Post your request', desc: 'Sender posts what needs delivering. Traveler posts their trip and space available.' },
            { step: '2', icon: '🤝', title: 'Get matched', desc: 'We find verified travelers on your exact route and date range. Browse their ratings.' },
            { step: '3', icon: '⭐', title: 'Deliver and review', desc: 'Meet safely, hand over the package, confirm delivery, then both leave honest reviews.' },
          ].map((item) => (
            <div key={item.step} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative">
              <div className="absolute -top-3 -left-3 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                {item.step}
              </div>
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="font-semibold text-lg text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="bg-orange-50 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Built on trust</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: '✅', title: 'Email verified', desc: 'Every account confirms their email before posting' },
              { icon: '⭐', title: 'Ratings & reviews', desc: 'Honest reviews after every delivery — visible to all' },
              { icon: '🔒', title: 'Safety rules', desc: 'Clear prohibited items list, acknowledged before every post' },
              { icon: '🛡️', title: 'Admin moderation', desc: 'Reports reviewed by our team. Bad actors removed fast' },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="text-2xl mb-3">{item.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-900 py-16 text-center px-6">
        <h2 className="text-3xl font-bold text-white mb-3">Ready to connect?</h2>
        <p className="text-gray-400 mb-8">Join hundreds of Desi community members already using MyDesiKonnect</p>
        <Link href="/register" className="inline-block px-8 py-3 bg-orange-500 hover:bg-orange-400 text-white font-semibold rounded-xl text-base">
          🌏 Join the community — it is free
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <span>© 2024 MyDesiKonnect. Made with ❤️ for the Desi community.</span>
          <div className="flex gap-6">
            <Link href="/trust-safety" className="hover:text-gray-600">Trust & Safety</Link>
            <Link href="/terms" className="hover:text-gray-600">Terms</Link>
            <Link href="/privacy" className="hover:text-gray-600">Privacy</Link>
          </div>
        </div>
      </footer>

    </main>
  )
}
