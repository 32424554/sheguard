"use client";
import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [msg, setMsg] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("Frontend only — backend not connected.");
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-3xl bg-white shadow-xl">
        <h1 className="text-2xl font-bold text-purple-950 mb-6">Create account</h1>
        <input
          type="email" placeholder="Email" required
          className="w-full mb-3 px-4 py-3 rounded-xl border border-pink-200 outline-none focus:border-pink-500"
        />
        <input
          type="password" placeholder="Password (min 6 chars)" required minLength={6}
          className="w-full mb-3 px-4 py-3 rounded-xl border border-pink-200 outline-none focus:border-pink-500"
        />
        <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold">
          Sign up
        </button>
        {msg && <p className="mt-3 text-sm text-center text-purple-900/70">{msg}</p>}
        <p className="mt-4 text-center text-sm text-purple-900/60">
          Have an account? <Link href="/login" className="text-pink-600">Login</Link>
        </p>
      </form>
    </main>
  );
}
