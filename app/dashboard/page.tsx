// app/dashboard/page.tsx
import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-purple-950 mb-2">
          Welcome to SHEGUARD
        </h1>
        <p className="text-purple-900/70 mb-8">You're safe.</p>

        <div className="flex justify-center mb-8">
          <div className="w-56 h-56 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 text-white font-bold text-3xl flex items-center justify-center shadow-2xl shadow-pink-300">
            SOS
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link href="/login" className="p-4 rounded-2xl bg-white border border-pink-100 text-center font-semibold text-purple-950">
            Login
          </Link>
          <Link href="/register" className="p-4 rounded-2xl bg-white border border-pink-100 text-center font-semibold text-purple-950">
            Register
          </Link>
        </div>
      </div>
    </main>
  );
}
