"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { STUDENTS } from "@/lib/data";
import { Logo } from "@/components/Logo";

const sorted = [...STUDENTS].sort((a, b) => a.localeCompare(b));

export default function LandingPage() {
  const router = useRouter();
  const [step, setStep] = useState<"password" | "name">("password");
  const [password, setPassword] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => {
      if (r.ok)
        r.json().then((d) => {
          if (d.isAdmin) router.replace("/admin");
          else if (d.voterName) router.replace("/vote");
        });
    });
  }, [router]);

  useEffect(() => {
    if (step === "name") searchRef.current?.focus();
  }, [step]);

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/enter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, voterName: sorted[0] }),
    });
    setLoading(false);
    if (res.status === 401) {
      setError("Incorrect password. Try again.");
    } else {
      await fetch("/api/auth/logout", { method: "POST" });
      setStep("name");
    }
  };

  const handleNameSelect = async (name: string) => {
    setSelected(name);
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/enter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, voterName: name }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/vote");
    } else {
      setError("Something went wrong. Please try again.");
      setSelected("");
    }
  };

  const filtered = sorted.filter((s) =>
    s.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-5">
            <div className="bg-white rounded-2xl shadow-md px-6 py-4 border border-purple-100">
              <Logo size="lg" />
            </div>
          </div>
          <p className="text-purple-500 text-sm font-medium">
            Cast your votes for the yearbook
          </p>
        </div>

        {/* Step 1 — Password */}
        {step === "password" && (
          <div className="bg-white rounded-2xl shadow-xl border border-purple-100 p-8">
            <h2 className="text-lg font-bold text-purple-900 mb-1">
              Enter the class password
            </h2>
            <p className="text-sm text-purple-300 mb-6">
              Your professor will share this with the class.
            </p>
            <form onSubmit={handlePassword} className="space-y-4">
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-lg tracking-widest text-purple-900 placeholder-purple-200"
              />
              {error && (
                <p className="text-red-500 text-sm font-medium">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading || !password}
                className="w-full bg-purple-700 hover:bg-purple-800 disabled:bg-purple-300 text-white py-3 rounded-xl font-bold text-base transition-colors shadow-md"
              >
                {loading ? "Checking…" : "Continue →"}
              </button>
            </form>
            <div className="mt-6 text-center">
              <button
                onClick={() => router.push("/admin")}
                className="text-xs text-purple-200 hover:text-purple-400 transition"
              >
                Admin access
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Pick your name */}
        {step === "name" && (
          <div className="bg-white rounded-2xl shadow-xl border border-purple-100 p-8">
            <button
              onClick={() => { setStep("password"); setSearch(""); setSelected(""); }}
              className="text-sm text-purple-500 hover:text-purple-700 mb-4 flex items-center gap-1 font-medium"
            >
              ← Back
            </button>
            <h2 className="text-lg font-bold text-purple-900 mb-1">Who are you?</h2>
            <p className="text-sm text-purple-400 mb-4">
              Select your name from the class list to begin voting.
            </p>

            <input
              ref={searchRef}
              type="text"
              placeholder="Type to search your name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none text-sm mb-3 text-purple-900"
            />

            {error && (
              <p className="text-red-500 text-sm mb-2 font-medium">{error}</p>
            )}

            <div className="max-h-72 overflow-y-auto rounded-xl border border-purple-100 divide-y divide-purple-50">
              {filtered.length === 0 ? (
                <p className="text-center text-purple-300 py-6 text-sm">
                  No match found.
                </p>
              ) : (
                filtered.map((name) => (
                  <button
                    key={name}
                    onClick={() => handleNameSelect(name)}
                    disabled={loading}
                    className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors hover:bg-purple-50 hover:text-purple-800 ${
                      selected === name && loading
                        ? "bg-purple-50 text-purple-700"
                        : "text-gray-700"
                    }`}
                  >
                    {selected === name && loading ? "Loading…" : name}
                  </button>
                ))
              )}
            </div>

            <p className="text-xs text-purple-200 text-center mt-4">
              {STUDENTS.length} students · scroll or type to find yourself
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
