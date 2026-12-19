// app/login/page.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("Loading...");
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg(error.message);
    else window.location.href = "/dashboard";
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-3xl bg-white shadow-xl">
        <h1 className="text-2xl font-bold text-purple-950 mb-6">Login</h1>
        <input
          type="email" placeholder="Email" required
          value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-3 px-4 py-3 rounded-xl border border-pink-200 outline-none focus:border-pink-500"
        />
        <input
          type="password" placeholder="Password" required
          value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-3 px-4 py-3 rounded-xl border border-pink-200 outline-none focus:border-pink-500"
        />
        <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold">
          Sign in
        </button>
        {msg && <p className="mt-3 text-sm text-center text-purple-900/70">{msg}</p>}
        <p className="mt-4 text-center text-sm text-purple-900/60">
          No account? <Link href="/register" className="text-pink-600">Register</Link>
        </p>
      </form>
    </main>
  );
}
