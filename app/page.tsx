"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

type Hackathon = {
  id: string;
  name: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  mode?: "online" | "offline" | "hybrid" | "unknown";
  prizes?: string;
  category?: string;
  skillLevel?: string;
  url: string;
  source: string;
};

const DEFAULT_FILTERS = {
  query: "",
  mode: "any" as "any" | "online" | "offline" | "hybrid",
  category: "any",
  skill: "any",
  prize: "any",
};

export default function HomePage() {
  const [items, setItems] = useState<Hackathon[]>([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [dark, setDark] = useState(false);
  const [connected, setConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  useEffect(() => {
    const es = new EventSource("/api/stream");
    esRef.current = es;
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);
    es.onmessage = (e) => {
      if (!e.data) return;
      try {
        const obj = JSON.parse(e.data) as Hackathon | { heartbeat: true };
        if ((obj as any).heartbeat) return;
        setItems((prev) => {
          const exists = prev.find((p) => p.id === (obj as Hackathon).id);
          if (exists) {
            return prev.map((p) => (p.id === (obj as Hackathon).id ? { ...p, ...(obj as Hackathon) } : p));
          }
          return [obj as Hackathon, ...prev].slice(0, 500);
        });
      } catch {}
    };
    return () => {
      es.close();
    };
  }, []);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      const q = filters.query.trim().toLowerCase();
      const matchesQuery = !q ||
        it.name.toLowerCase().includes(q) ||
        (it.location || "").toLowerCase().includes(q) ||
        (it.prizes || "").toLowerCase().includes(q) ||
        it.source.toLowerCase().includes(q);
      const matchesMode = filters.mode === "any" || it.mode === filters.mode;
      const matchesCategory = filters.category === "any" || (it.category || "").toLowerCase().includes(filters.category);
      const matchesSkill = filters.skill === "any" || (it.skillLevel || "").toLowerCase().includes(filters.skill);
      const matchesPrize = filters.prize === "any" || (it.prizes || "").toLowerCase().includes(filters.prize);
      return matchesQuery && matchesMode && matchesCategory && matchesSkill && matchesPrize;
    });
  }, [items, filters]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 backdrop-blur bg-white/70 dark:bg-gray-900/70 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="text-xl font-semibold text-teal-600">Hackathon Radar</Link>
          <span className={`text-xs px-2 py-1 rounded-full ml-2 ${connected ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'}`}>{connected ? 'Live' : 'Offline'}</span>
          <nav className="ml-auto flex items-center gap-3">
            <Link href="/about" className="text-sm text-gray-600 dark:text-gray-300 hover:text-teal-600">About</Link>
            <button className="rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-1 text-sm" onClick={() => setDark((d) => !d)}>
              {dark ? 'Light' : 'Dark'}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-4 py-6 flex-1">
        <section className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-6">
              <input
                className="input"
                placeholder="Search hackathons by name, location, prize..."
                value={filters.query}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <select className="input" value={filters.mode} onChange={(e) => setFilters({ ...filters, mode: e.target.value as any })}>
                <option value="any">Any mode</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <input className="input" placeholder="Category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value.toLowerCase() })} />
            </div>
            <div className="md:col-span-2">
              <input className="input" placeholder="Skill Level" value={filters.skill} onChange={(e) => setFilters({ ...filters, skill: e.target.value.toLowerCase() })} />
            </div>
          </div>
        </section>

        <section>
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((h) => (
                <motion.a
                  key={h.id}
                  href={h.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="card p-4 group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold group-hover:text-teal-600">{h.name}</h3>
                      <p className="text-xs text-gray-500">{h.source}</p>
                    </div>
                    <span className="text-xs rounded-full px-2 py-1 bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">{h.mode || 'unknown'}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div className="text-gray-600 dark:text-gray-300"><span className="text-gray-500">Dates:</span> {h.startDate || '?'} - {h.endDate || '?'}</div>
                    <div className="text-gray-600 dark:text-gray-300"><span className="text-gray-500">Location:</span> {h.location || 'N/A'}</div>
                    <div className="text-gray-600 dark:text-gray-300"><span className="text-gray-500">Prizes:</span> {h.prizes || 'N/A'}</div>
                    <div className="text-gray-600 dark:text-gray-300"><span className="text-gray-500">Category:</span> {h.category || 'General'}</div>
                  </div>
                  <div className="mt-4">
                    <span className="btn-primary">Register →</span>
                  </div>
                </motion.a>
              ))}
            </div>
          </AnimatePresence>
        </section>
      </main>

      <footer className="border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-gray-500">
          © {new Date().getFullYear()} Hackathon Radar. Live data via scrapers.
        </div>
      </footer>
    </div>
  );
}
