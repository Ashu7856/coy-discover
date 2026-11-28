"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Match } from "@/lib/types";
import Photo from "../../components/Photo";

function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .matches()
      .then(({ matches }) => setMatches(matches))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="px-5 pb-6 pt-4">
      <header className="flex items-center gap-3">
        <Link
          href="/discover"
          aria-label="Back to Discover"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800/80 text-lg transition hover:bg-zinc-700"
        >
          ←
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Matches</h1>
        {matches && matches.length > 0 && (
          <span className="rounded-full bg-pink-600/20 px-2.5 py-0.5 text-sm font-semibold text-pink-400">
            {matches.length}
          </span>
        )}
      </header>
      <p className="mt-1 text-sm text-zinc-500">
        Only people you both liked show up here.
      </p>

      {error && <p className="mt-10 text-center text-rose-400">{error}</p>}

      {!error && matches === null && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-zinc-900" />
          ))}
        </div>
      )}

      {matches?.length === 0 && (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="text-5xl">💌</div>
          <h2 className="mt-4 text-lg font-semibold">No matches yet</h2>
          <p className="mt-1 max-w-xs text-sm text-zinc-400">
            When someone you like likes you back, they&apos;ll appear here.
          </p>
          <Link
            href="/discover"
            className="mt-6 rounded-full bg-pink-600 px-6 py-2.5 font-semibold text-white transition hover:bg-pink-500"
          >
            Start swiping
          </Link>
        </div>
      )}

      {matches && matches.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-3">
          {matches.map(({ profile, matchedAt }) => (
            <li key={profile.id} className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-zinc-900">
              <Photo src={profile.photo} name={profile.name} className="h-full w-full" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-10">
                <p className="font-semibold">
                  {profile.name}, {profile.age}
                </p>
                <p className="truncate text-xs text-zinc-300">{profile.college}</p>
                <p className="mt-0.5 text-[11px] text-pink-300">Matched {timeAgo(matchedAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
