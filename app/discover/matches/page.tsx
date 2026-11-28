"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Match } from "@/lib/types";
import Photo from "../../components/Photo";

const tilts = ["-rotate-1", "rotate-1", "rotate-[0.5deg]", "-rotate-[0.5deg]"];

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
    <div className="px-5 pb-8 pt-5">
      <header className="flex items-center gap-3">
        <Link
          href="/discover"
          aria-label="Back to Discover"
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-white text-lg font-black shadow-chunk-sm transition active:translate-y-0.5 active:shadow-none"
        >
          ←
        </Link>
        <h1 className="text-[32px] font-black leading-none tracking-tight">
          Matches<span className="text-coy">.</span>
        </h1>
        {matches && matches.length > 0 && (
          <span className="rounded-full border-2 border-ink bg-coy px-2.5 py-0.5 text-sm font-black shadow-chunk-sm">
            {matches.length}
          </span>
        )}
      </header>

      <div className="mt-4 rounded-2xl border-2 border-ink bg-lilac px-4 py-3 text-sm font-semibold shadow-chunk-sm">
        🔒 Only people you <b>both</b> liked show up here. Nobody sees a one-sided like.
      </div>

      {error && <p className="mt-10 text-center font-bold text-coy-dark">{error}</p>}

      {!error && matches === null && (
        <div className="mt-6 grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl border-2 border-ink bg-lilac" />
          ))}
        </div>
      )}

      {matches?.length === 0 && (
        <div className="mt-14 flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-ink bg-butter text-4xl shadow-chunk">
            💌
          </div>
          <h2 className="mt-5 text-2xl font-black tracking-tight">No matches yet</h2>
          <p className="mt-1 max-w-xs text-sm font-medium text-zinc-500">
            When someone you like likes you back, they&apos;ll appear here.
          </p>
          <Link
            href="/discover"
            className="mt-6 rounded-full border-2 border-ink bg-coy px-6 py-2.5 font-black shadow-chunk transition active:translate-y-0.5 active:shadow-none"
          >
            Start swiping
          </Link>
        </div>
      )}

      {matches && matches.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-4">
          {matches.map(({ profile, matchedAt }, i) => (
            <li
              key={profile.id}
              className={`overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-chunk ${tilts[i % tilts.length]}`}
            >
              <div className="aspect-square border-b-2 border-ink bg-lilac">
                <Photo src={profile.photo} name={profile.name} className="h-full w-full" />
              </div>
              <div className="px-3 py-2.5">
                <p className="font-black leading-tight">
                  {profile.name}, <span className="text-zinc-400">{profile.age}</span>
                </p>
                <p className="truncate text-xs font-semibold text-zinc-500">{profile.college}</p>
                <p className="mt-1 inline-block rounded-full bg-coy/15 px-2 py-0.5 text-[11px] font-bold text-coy-dark">
                  ♥ {timeAgo(matchedAt)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
