"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

interface VoterRecord {
  voterName: string;
  votes: Array<{ id: string; categoryName: string; studentName: string }>;
}

interface Result {
  categoryName: string;
  totalVotes: number;
  standings: Array<{ name: string; count: number }>;
}

export default function AdminPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<"votes" | "results">("votes");
  const [voters, setVoters] = useState<VoterRecord[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [expandedVoter, setExpandedVoter] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (r.ok) {
        const d = await r.json();
        if (d.isAdmin) { setAuthed(true); loadData(); }
        else setAuthed(false);
      } else {
        setAuthed(false);
      }
    });
  }, []);

  const loadData = () => {
    setDataLoading(true);
    Promise.all([
      fetch("/api/admin/votes").then((r) => r.json()),
      fetch("/api/admin/results").then((r) => r.json()),
    ]).then(([v, r]) => {
      setVoters(v);
      setResults(r);
      setDataLoading(false);
    });
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    const res = await fetch("/api/auth/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoginLoading(false);
    if (res.ok) { setAuthed(true); loadData(); }
    else setLoginError("Incorrect admin password.");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const filteredVoters = voters.filter((v) =>
    v.voterName.toLowerCase().includes(search.toLowerCase())
  );
  const totalVoters = voters.length;
  const votersWithVotes = voters.filter((v) => v.votes.length > 0).length;
  const totalVotesCast = voters.reduce((acc, v) => acc + v.votes.length, 0);

  if (authed === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">Loading…</div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="page-content min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🔐</div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Access</h1>
            <p className="text-gray-400 text-sm mt-1">2026BA Superlatives</p>
          </div>
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none tracking-widest text-lg"
              />
              {loginError && <p className="text-red-500 text-sm">{loginError}</p>}
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-purple-700 hover:bg-purple-800 disabled:bg-purple-300 text-white py-3 rounded-xl font-semibold transition-colors"
              >
                {loginLoading ? "Checking…" : "Sign In"}
              </button>
            </form>
            <div className="mt-4 text-center">
              <button onClick={() => router.push("/")} className="text-sm text-gray-400 hover:text-gray-600">
                ← Back to voting
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content min-h-screen">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-3">
            <button onClick={loadData} className="text-sm text-purple-700 hover:text-purple-900 border border-purple-200 px-3 py-1.5 rounded-lg transition">
              Refresh
            </button>
            <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg transition">
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-purple-700">{totalVoters}</p>
            <p className="text-sm text-gray-500 mt-1">Students Voted</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-green-600">{votersWithVotes}</p>
            <p className="text-sm text-gray-500 mt-1">With Selections</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-purple-600">{totalVotesCast}</p>
            <p className="text-sm text-gray-500 mt-1">Total Votes Cast</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab("votes")} className={`px-5 py-2 rounded-xl font-medium text-sm transition-all ${tab === "votes" ? "bg-purple-700 text-white shadow" : "bg-white text-purple-600 border border-purple-200 hover:bg-purple-50"}`}>
            Votes by Student
          </button>
          <button onClick={() => setTab("results")} className={`px-5 py-2 rounded-xl font-medium text-sm transition-all ${tab === "results" ? "bg-purple-700 text-white shadow" : "bg-white text-purple-600 border border-purple-200 hover:bg-purple-50"}`}>
            Results by Category
          </button>
        </div>

        {dataLoading ? (
          <div className="text-center text-gray-400 py-20">Loading data…</div>
        ) : (
          <>
            {tab === "votes" && (
              <div>
                <input
                  type="text"
                  placeholder="Search by name…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full max-w-sm px-4 py-2.5 border border-gray-300 rounded-xl mb-4 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
                <div className="space-y-3">
                  {filteredVoters.map((voter) => (
                    <div key={voter.voterName} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                      <button
                        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition text-left"
                        onClick={() => setExpandedVoter(expandedVoter === voter.voterName ? null : voter.voterName)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-semibold text-sm">
                            {voter.voterName.charAt(0).toUpperCase()}
                          </div>
                          <p className="font-medium text-gray-900">{voter.voterName}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${voter.votes.length > 0 ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                            {voter.votes.length} vote{voter.votes.length !== 1 ? "s" : ""}
                          </span>
                          <svg className={`w-4 h-4 text-gray-400 transition-transform ${expandedVoter === voter.voterName ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </button>

                      {expandedVoter === voter.voterName && (
                        <div className="px-6 pb-5 border-t border-gray-50">
                          {voter.votes.length === 0 ? (
                            <p className="text-gray-400 text-sm py-3">No votes cast yet.</p>
                          ) : (
                            <div className="mt-4 space-y-2">
                              {Object.entries(
                                voter.votes.reduce((acc, v) => {
                                  if (!acc[v.categoryName]) acc[v.categoryName] = [];
                                  acc[v.categoryName].push(v.studentName);
                                  return acc;
                                }, {} as Record<string, string[]>)
                              ).map(([category, nominees]) => (
                                <div key={category} className="flex items-start gap-4 text-sm py-1.5 border-b border-gray-50 last:border-0">
                                  <span className="text-gray-400 font-medium flex-1">{category}</span>
                                  <span className="text-gray-700 flex-1 text-right">{nominees.join(", ")}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                  {filteredVoters.length === 0 && (
                    <div className="text-center text-gray-400 py-10">
                      {voters.length === 0 ? "No votes have been cast yet." : "No students match your search."}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "results" && (
              <div className="space-y-6">
                {results.map((result) => (
                  <div key={result.categoryName} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">{result.categoryName}</h3>
                      <span className="text-sm text-gray-400">{result.totalVotes} total votes</span>
                    </div>
                    {result.standings.length === 0 ? (
                      <p className="px-6 py-4 text-gray-400 text-sm">No votes yet.</p>
                    ) : (
                      <div className="p-4 space-y-2">
                        {result.standings.map((s, i) => {
                          const pct = result.totalVotes > 0 ? (s.count / result.totalVotes) * 100 : 0;
                          return (
                            <div key={s.name} className="flex items-center gap-3">
                              <span className="text-sm w-6 text-center">
                                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                              </span>
                              <span className="text-sm font-medium text-gray-700 w-44 truncate">{s.name}</span>
                              <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                                <div className="bg-purple-600 rounded-full h-2.5 transition-all" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs text-gray-400 w-16 text-right">
                                {s.count} vote{s.count !== 1 ? "s" : ""}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
