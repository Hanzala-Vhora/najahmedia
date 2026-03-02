"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    const correct = process.env.NEXT_PUBLIC_APP_PASSWORD;
    if (password === correct) {
      sessionStorage.setItem("najah_authed", "1");
      router.replace("/");
    } else {
      setError(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D1A] flex items-center justify-center px-6">
      {/* Background grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(#C8102E 1px, transparent 1px), linear-gradient(to right, #C8102E 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#C8102E] rounded-2xl mb-4 shadow-lg shadow-[#C8102E]/20">
            <span className="text-white font-bold text-xl">N</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Najah Media
          </h1>
          <p className="text-stone-500 text-sm mt-1">Audit Engine — Internal Access</p>
        </div>

        {/* Card */}
        <div className="bg-[#12121F] border border-stone-800 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-stone-400 mb-2 uppercase tracking-widest">
                Access Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                autoFocus
                placeholder="Enter password"
                className={`w-full bg-[#0D0D1A] border rounded-lg px-4 py-3 text-white placeholder-stone-700 focus:outline-none transition ${
                  error
                    ? "border-red-600 focus:border-red-500"
                    : "border-stone-700 focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]"
                }`}
              />
              {error && (
                <p className="text-red-500 text-xs mt-1.5">
                  Incorrect password. Try again.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full py-3 bg-[#C8102E] hover:bg-[#a50e27] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                "Enter"
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-stone-700 mt-6">
          Restricted access — Najah Media personnel only
        </p>
      </div>
    </div>
  );
}
