"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { CATEGORIES as STATIC_CATEGORIES, STUDENTS as STATIC_STUDENTS } from "@/lib/data";

interface Vote {
  id: string;
  categoryName: string;
  studentName: string;
}

export default function VotePage() {
  const router = useRouter();
  const [voterName, setVoterName] = useState<string | null>(null);
  const [students, setStudents] = useState<string[]>(STATIC_STUDENTS);
  const [categories, setCategories] = useState<string[]>(STATIC_CATEGORIES);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [search, setSearch] = useState("");

  // Auth check
  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => {
      if (!r.ok) { router.replace("/"); return; }
      const d = await r.json();
      if (d.isAdmin) { router.replace("/admin"); return; }
      if (!d.voterName) { router.replace("/"); return; }
      setVoterName(d.voterName);
    });
  }, [router]);

  // Load data
  useEffect(() => {
    if (!voterName) return;

    const safeJson = async (res: Response) => {
      if (!res.ok) return null;
      try { return await res.json(); } catch { return null; }
    };

    Promise.all([
      fetch("/api/students").then(safeJson),
      fetch("/api/categories").then(safeJson),
      fetch("/api/votes").then(safeJson),
    ]).then(([s, c, v]) => {
      if (Array.isArray(s)) setStudents(s);
      if (Array.isArray(c)) setCategories(c);
      if (Array.isArray(v)) setVotes(v);
    }).catch((err) => {
      console.error("Failed to load voting data:", err);
    });
  }, [voterName]);

  const isVoted = (categoryName: string, studentName: string) =>
    votes.some((v) => v.categoryName === categoryName && v.studentName === studentName);

  const getVotesForCategory = (categoryName: string) =>
    votes.filter((v) => v.categoryName === categoryName).map((v) => v.studentName);

  const showToast = (msg: string, type: "success" | "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2200);
  };

  const toggleVote = async (categoryName: string, studentName: string) => {
    const key = `${categoryName}|${studentName}`;
    setSaving(key);
    const already = isVoted(categoryName, studentName);

    if (already) {
      const res = await fetch("/api/votes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryName, studentName }),
      });
      if (res.ok) {
        setVotes((prev) =>
          prev.filter((v) => !(v.categoryName === categoryName && v.studentName === studentName))
        );
        showToast("Vote removed", "success");
      } else {
        showToast("Failed to remove vote", "error");
      }
    } else {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryName, studentName }),
      });
      if (res.ok) {
        const newVote = await res.json();
        setVotes((prev) => [...prev, newVote]);
        showToast("✓ Vote saved!", "success");
      } else {
        showToast("Failed to save vote", "error");
      }
    }
    setSaving(null);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const categoriesVoted = new Set(votes.map((v) => v.categoryName)).size;
  const displayStudents = search
    ? students.filter((s) => s.toLowerCase().includes(search.toLowerCase()))
    : students;

  if (!voterName) {
    return (
      <div className="page-content min-h-screen flex items-center justify-center">
        <div className="text-purple-400 font-medium">Loading…</div>
      </div>
    );
  }

  return (
    <div className="page-content min-h-screen">
      {/* Navbar */}
      <nav className="bg-white/90 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-purple-900">{voterName}</p>
              <p className="text-xs text-purple-400">
                {categoriesVoted}/{categories.length} categories voted
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-purple-400 hover:text-purple-700 border border-purple-200 px-3 py-1.5 rounded-lg transition font-medium"
            >
              Exit
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero banner */}
        <div className="bg-gradient-to-r from-purple-800 to-purple-600 rounded-2xl p-6 mb-8 text-white shadow-lg">
          <h2 className="text-xl font-extrabold mb-1">
            Hey {voterName.split(" ")[0]}, cast your votes! 🎉
          </h2>
          <p className="text-purple-200 text-sm mb-4">
            Select <span className="text-white font-semibold">as many classmates as you like</span> per category — you can change your votes anytime.
          </p>
          <div className="flex items-center justify-between bg-purple-900/40 rounded-xl px-4 py-2.5 mb-2">
            <span className="text-sm text-purple-200">Progress</span>
            <span className="text-sm font-bold">
              {categoriesVoted} / {categories.length} categories
            </span>
          </div>
          <div className="bg-purple-900/40 rounded-full h-2.5">
            <div
              className="bg-white rounded-full h-2.5 transition-all duration-500"
              style={{
                width: categories.length > 0
                  ? `${(categoriesVoted / categories.length) * 100}%`
                  : "0%",
              }}
            />
          </div>
        </div>

        {/* Global student search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="🔍  Search a classmate across all categories…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md px-4 py-2.5 border-2 border-purple-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white text-purple-900 placeholder-purple-300 shadow-sm"
          />
        </div>

        {/* Category cards */}
        <div className="space-y-5">
          {categories.map((categoryName) => {
            const selected = getVotesForCategory(categoryName);
            return (
              <div
                key={categoryName}
                className="bg-white rounded-2xl shadow-sm border border-purple-100 overflow-hidden"
              >
                {/* Category header */}
                <div className="px-6 py-4 bg-purple-50 border-b border-purple-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-purple-900">{categoryName}</h3>
                    <p className="text-xs text-purple-400 mt-0.5">Select all that apply</p>
                  </div>
                  {selected.length > 0 ? (
                    <span className="bg-purple-700 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {selected.length} selected
                    </span>
                  ) : (
                    <span className="bg-purple-100 text-purple-400 text-xs font-semibold px-3 py-1 rounded-full">
                      No votes yet
                    </span>
                  )}
                </div>

                {/* Student grid */}
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {displayStudents.map((studentName) => {
                    const voted = isVoted(categoryName, studentName);
                    const isSaving = saving === `${categoryName}|${studentName}`;
                    return (
                      <button
                        key={studentName}
                        onClick={() => toggleVote(categoryName, studentName)}
                        disabled={isSaving}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all text-left ${
                          voted
                            ? "border-purple-600 bg-purple-50 text-purple-800"
                            : "border-gray-200 bg-white text-gray-600 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700"
                        } ${isSaving ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                      >
                        {/* Checkbox indicator */}
                        <span
                          className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                            voted
                              ? "border-purple-600 bg-purple-600"
                              : "border-gray-300"
                          }`}
                        >
                          {voted && (
                            <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </span>
                        <span className="truncate leading-tight">{studentName}</span>
                      </button>
                    );
                  })}
                  {displayStudents.length === 0 && (
                    <p className="col-span-3 text-purple-300 text-sm py-3">
                      No students match your search.
                    </p>
                  )}
                </div>

                {/* Selected names summary */}
                {selected.length > 0 && (
                  <div className="px-6 py-3 bg-purple-50 border-t border-purple-100">
                    <p className="text-xs text-purple-600 font-medium">
                      Your picks: <span className="text-purple-800">{selected.join(" · ")}</span>
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Done message */}
        {votes.length > 0 && (
          <div className="mt-8 bg-purple-700 rounded-2xl p-6 text-center shadow-lg">
            <div className="text-3xl mb-2">✅</div>
            <h3 className="font-extrabold text-white text-lg">Votes saved!</h3>
            <p className="text-purple-200 text-sm mt-1">
              You&apos;ve voted in{" "}
              <span className="text-white font-bold">{categoriesVoted}</span> of{" "}
              <span className="text-white font-bold">{categories.length}</span> categories.
              Come back anytime to update your picks.
            </p>
          </div>
        )}

        <p className="text-center text-xs text-purple-300 mt-8 pb-4">
          Follow the Research · 2026BA Yearbook Superlatives
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl text-white text-sm font-bold shadow-xl z-50 transition-all ${
            toast.type === "success" ? "bg-purple-700" : "bg-red-500"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
