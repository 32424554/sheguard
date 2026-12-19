
import Link from "next/link";
import { Shield, Heart, MapPin, Bell, Clock, Users, Lock, CheckCircle } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-purple-50 text-slate-900">

      {/* ───── NAVBAR ───── */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-pink-100">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Shield className="w-8 h-8 text-pink-600" strokeWidth={2.5} />
              <Heart className="w-3 h-3 text-pink-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 fill-pink-600" />
            </div>
            <span className="font-bold text-xl tracking-tight text-purple-900">SHEGUARD</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-purple-700 hover:text-pink-600">
              Login
            </Link>
            <Link
              href="/register"
              className="px-5 py-2 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold shadow-lg shadow-pink-200 hover:shadow-pink-300 transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ───── HERO ───── */}
      <section className="relative overflow-hidden">
        <div className="absolute top-20 -left-20 w-96 h-96 bg-pink-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-purple-200/40 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-28 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/70 backdrop-blur border border-pink-200 text-xs font-medium text-pink-700 mb-6">
              <Lock className="w-3 h-3" /> Private by design
            </div>

            <h1 className="text-5xl md:text-6xl font-bold leading-tight text-purple-950">
              Your Safety.
              <br />
              Your Strength.
              <br />
              <span className="bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                Your SHEGUARD.
              </span>
            </h1>

            <p className="mt-6 text-lg text-purple-900/70 leading-relaxed max-w-lg">
              Stay connected to the people who matter. Get help faster, share your
              location, and feel more confident wherever life takes you.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/register"
                className="px-8 py-4 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold shadow-xl shadow-pink-200 hover:shadow-pink-300 transition text-center"
              >
                Get Started
              </Link>
              <Link
                href="#features"
                className="px-8 py-4 rounded-full bg-white border border-pink-200 text-purple-900 font-semibold hover:bg-pink-50 transition text-center"
              >
                Explore Safety Features
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-6 text-sm text-purple-900/60">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-500" /> Free to start
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-500" /> No card required
              </div>
            </div>
          </div>

          {/* Product mockup */}
          <div className="relative">
            <div className="relative mx-auto w-72 h-[560px] rounded-[3rem] bg-gradient-to-b from-purple-900 to-purple-950 p-3 shadow-2xl shadow-purple-300/50">
              <div className="w-full h-full rounded-[2.5rem] bg-gradient-to-b from-pink-50 to-white overflow-hidden flex flex-col">
                <div className="px-5 pt-8 pb-4">
                  <p className="text-xs text-purple-900/60">Welcome back</p>
                  <p className="text-lg font-bold text-purple-950">You're safe</p>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <div className="relative">
                    <div className="w-40 h-40 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white font-bold text-2xl shadow-2xl shadow-pink-300">
                      SOS
                    </div>
                    <div className="absolute inset-0 rounded-full border-2 border-pink-300 animate-ping opacity-40" />
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <div className="h-2 rounded-full bg-pink-100 w-full" />
                  <div className="h-2 rounded-full bg-pink-100 w-2/3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───── FEATURES ───── */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-purple-950">
              Everything you need to feel safe
            </h2>
            <p className="mt-3 text-purple-900/60">
              Built for real emergencies. Designed for peace of mind.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Bell className="w-6 h-6" />,
                title: "One-tap SOS",
                desc: "Press and hold to trigger an emergency. Contacts are alerted with your live location instantly.",
              },
              {
                icon: <MapPin className="w-6 h-6" />,
                title: "Live Location Sharing",
                desc: "Trusted contacts follow your GPS on a private map with a secure, expiring link.",
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: "Emergency Contacts",
                desc: "Notify family and friends via SMS and email. See real delivery status.",
              },
              {
                icon: <Clock className="w-6 h-6" />,
                title: "Safety Timer",
                desc: "Set a deadline. If you miss it, your contacts are notified automatically.",
              },
              {
                icon: <MapPin className="w-6 h-6" />,
                title: "Nearby Safe Places",
                desc: "Find police stations, hospitals, and pharmacies around you — with directions.",
              },
              {
                icon: <Lock className="w-6 h-6" />,
                title: "Private by Design",
                desc: "Encrypted, expiring links. Location stops the moment the incident ends.",
              },
            ].map((f, i) => (
              <div
                key={i}
                className="p-6 rounded-3xl bg-white/70 backdrop-blur border border-pink-100 hover:border-pink-300 hover:shadow-xl hover:shadow-pink-100 transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-bold text-lg text-purple-950 mb-2">{f.title}</h3>
                <p className="text-sm text-purple-900/70 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── HOW IT WORKS ───── */}
      <section className="py-20 px-6 bg-gradient-to-b from-transparent via-pink-50/50 to-transparent">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-purple-950 text-center mb-14">
            How it works
          </h2>
          <div className="space-y-6">
            {[
              { n: "1", t: "Add your trusted contacts", d: "Mom, sister, friend — anyone you trust." },
              { n: "2", t: "Press SOS in an emergency", d: "Hold for 1.5 seconds to activate." },
              { n: "3", t: "Contacts get an alert", d: "SMS + email with a secure live tracking link." },
              { n: "4", t: "They see your live location", d: "Real-time GPS updates on a private map." },
              { n: "5", t: "Mark yourself safe", d: "Location sharing stops. Contacts are told you're okay." },
            ].map((s, i) => (
              <div
                key={i}
                className="flex gap-5 p-5 rounded-2xl bg-white/70 backdrop-blur border border-pink-100"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 text-white font-bold flex items-center justify-center">
                  {s.n}
                </div>
                <div>
                  <h3 className="font-semibold text-purple-950">{s.t}</h3>
                  <p className="text-sm text-purple-900/70 mt-1">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── PRIVACY ───── */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 text-purple-800 text-sm font-medium mb-6">
            <Lock className="w-4 h-4" /> Your privacy is sacred
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-purple-950">
            Your location is never public
          </h2>
          <p className="mt-4 text-purple-900/70 max-w-2xl mx-auto">
            Tracking links are cryptographically random, expire automatically, and can be
            revoked by you. We never sell your data, and never share it with advertisers.
          </p>
        </div>
      </section>

      {/* ───── FAQ ───── */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-purple-950 text-center mb-12">
            Questions, answered
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Does SHEGUARD work without an internet connection?",
                a: "SOS requires a connection to alert your contacts. If offline, your last known location is preserved and alerts are sent as soon as you reconnect.",
              },
              {
                q: "Who can see my location?",
                a: "Only the contacts you added, and only while an emergency is active. The link expires automatically — typically in 12 hours.",
              },
              {
                q: "Is my location stored forever?",
                a: "No. Location history is deleted when an incident is resolved, or after a short retention period.",
              },
              {
                q: "Can I delete my account and data?",
                a: "Yes, anytime from Settings. Deletion is permanent and immediate.",
              },
            ].map((faq, i) => (
              <details
                key={i}
                className="group p-5 rounded-2xl bg-white/70 backdrop-blur border border-pink-100 cursor-pointer"
              >
                <summary className="font-semibold text-purple-950 list-none flex justify-between items-center">
                  {faq.q}
                  <span className="text-pink-500 group-open:rotate-45 transition">+</span>
                </summary>
                <p className="mt-3 text-sm text-purple-900/70 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center p-12 rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 text-white shadow-2xl shadow-pink-200">
          <h2 className="text-3xl md:text-4xl font-bold">Ready to feel safer?</h2>
          <p className="mt-3 text-white/90">
            Join thousands of women who've made SHEGUARD part of their daily routine.
          </p>
          <Link
            href="/register"
            className="inline-block mt-8 px-8 py-4 rounded-full bg-white text-pink-600 font-semibold shadow-lg hover:shadow-xl transition"
          >
            Create your free account
          </Link>
        </div>
      </section>

      {/* ───── FOOTER ───── */}
      <footer className="border-t border-pink-100 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-purple-900/60">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-pink-600" />
            <span className="font-semibold text-purple-900">SHEGUARD</span>
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-pink-600">Privacy</Link>
            <Link href="/resources" className="hover:text-pink-600">Resources</Link>
            <Link href="/login" className="hover:text-pink-600">Login</Link>
          </div>
          <p>© {new Date().getFullYear()} SHEGUARD. Made with care.</p>
        </div>
      </footer>
    </main>
  );
}
