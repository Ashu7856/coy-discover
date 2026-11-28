"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { Match, PublicProfile, SwipeAction } from "@/lib/types";
import Photo from "../components/Photo";
import MatchModal from "./MatchModal";
import SwipeCard, { type SwipeCardHandle } from "./SwipeCard";

type Toast = { id: number; text: string; tone: "like" | "pass" | "error" };

export default function DiscoverDeck() {
  const [profiles, setProfiles] = useState<PublicProfile[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const topCard = useRef<SwipeCardHandle>(null);

  const fetchFeed = useCallback(
    () =>
      api
        .feed()
        .then(({ profiles }) => setProfiles(profiles))
        .catch((e: Error) => setLoadError(e.message)),
    [],
  );

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  function retry() {
    setLoadError(null);
    setProfiles(null);
    fetchFeed();
  }

  const showToast = useCallback((text: string, tone: Toast["tone"]) => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1400);
    return () => clearTimeout(t);
  }, [toast]);

  // Called once the card has finished animating off-screen.
  const handleSwiped = useCallback(
    async (profile: PublicProfile, action: SwipeAction) => {
      // Optimistic: drop the card immediately so the next one is instant.
      setProfiles((list) => list?.filter((p) => p.id !== profile.id) ?? null);
      showToast(action === "like" ? `You liked ${profile.name}` : `Passed on ${profile.name}`, action);

      try {
        const res = await api.swipe(profile.id, action);
        if (res.matched && res.match) setMatch(res.match);
      } catch (e) {
        if ((e as { status?: number }).status === 409) return; // already recorded
        // Roll back so the user can try again.
        setProfiles((list) => (list ? [profile, ...list] : [profile]));
        showToast("Couldn't save that swipe. Try again.", "error");
      }
    },
    [showToast],
  );

  // Desktop keyboard shortcuts: ← pass, → like.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (match) return;
      if (e.key === "ArrowRight") topCard.current?.swipe("like");
      if (e.key === "ArrowLeft") topCard.current?.swipe("pass");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [match]);

  async function startOver() {
    await api.reset();
    retry();
  }

  const top = profiles?.[0];
  const next = profiles?.[1];

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between px-5 pb-2 pt-4">
        <h1 className="text-2xl font-bold tracking-tight">Discover</h1>
        <Link
          href="/discover/matches"
          className="flex items-center gap-1.5 rounded-full bg-zinc-800/80 px-3.5 py-1.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-700"
        >
          <span className="text-pink-500">♥</span> Matches
        </Link>
      </header>

      <section className="relative mx-4 min-h-0 flex-1" aria-live="polite">
        {loadError && (
          <EmptyState
            emoji="😕"
            title="Couldn't load profiles"
            text={loadError}
            action={<PrimaryButton onClick={retry}>Retry</PrimaryButton>}
          />
        )}

        {!loadError && profiles === null && (
          <div className="absolute inset-0 animate-pulse rounded-3xl bg-zinc-900" />
        )}

        {profiles?.length === 0 && (
          <EmptyState
            emoji="✨"
            title="You're all caught up"
            text="No new profiles right now. Check your matches, or come back later."
            action={
              <div className="flex flex-col items-center gap-3">
                <Link
                  href="/discover/matches"
                  className="rounded-full bg-pink-600 px-6 py-2.5 font-semibold text-white transition hover:bg-pink-500"
                >
                  See your matches
                </Link>
                <button
                  onClick={startOver}
                  className="text-xs text-zinc-500 underline underline-offset-2 hover:text-zinc-300"
                >
                  Reset demo
                </button>
              </div>
            }
          />
        )}

        {/* Peek of the next card for depth */}
        {next && (
          <div
            key={`peek-${next.id}`}
            className="absolute inset-0 scale-[0.95] overflow-hidden rounded-3xl bg-zinc-900 opacity-60"
            aria-hidden
          >
            <Photo src={next.photo} name={next.name} className="h-full w-full" />
          </div>
        )}

        {top && (
          <SwipeCard
            key={top.id}
            ref={topCard}
            profile={top}
            onSwiped={(action) => handleSwiped(top, action)}
          />
        )}

        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium shadow-lg ${
                toast.tone === "like"
                  ? "bg-emerald-500 text-white"
                  : toast.tone === "pass"
                    ? "bg-zinc-700 text-zinc-100"
                    : "bg-rose-600 text-white"
              }`}
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="flex items-center justify-center gap-8 py-4">
        <ActionButton
          label="Pass"
          disabled={!top || !!match}
          onClick={() => topCard.current?.swipe("pass")}
          className="border-rose-500/60 text-rose-500 hover:bg-rose-500/10"
        >
          ✕
        </ActionButton>
        <ActionButton
          label="Like"
          disabled={!top || !!match}
          onClick={() => topCard.current?.swipe("like")}
          className="border-emerald-400/60 text-emerald-400 hover:bg-emerald-400/10"
        >
          ♥
        </ActionButton>
      </div>
      <p className="-mt-2 hidden pb-2 text-center text-xs text-zinc-600 md:block">
        Tip: use ← and → keys
      </p>

      <MatchModal match={match} onClose={() => setMatch(null)} />
    </div>
  );
}

function ActionButton({
  label,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`flex h-16 w-16 items-center justify-center rounded-full border-2 bg-zinc-900 text-2xl transition active:scale-90 disabled:opacity-30 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="rounded-full bg-pink-600 px-6 py-2.5 font-semibold text-white transition hover:bg-pink-500"
      {...props}
    />
  );
}

function EmptyState({
  emoji,
  title,
  text,
  action,
}: {
  emoji: string;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-800 px-8 text-center">
      <div className="text-5xl">{emoji}</div>
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-zinc-400">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
