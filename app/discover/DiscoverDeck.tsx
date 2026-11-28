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
  const [matchCount, setMatchCount] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const topCard = useRef<SwipeCardHandle>(null);

  const fetchAll = useCallback(
    () =>
      Promise.all([api.feed(), api.matches()])
        .then(([feed, m]) => {
          setProfiles(feed.profiles);
          setMatchCount(m.matches.length);
        })
        .catch((e: Error) => setLoadError(e.message)),
    [],
  );

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  function retry() {
    setLoadError(null);
    setProfiles(null);
    fetchAll();
  }

  const showToast = useCallback((text: string, tone: Toast["tone"]) => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1300);
    return () => clearTimeout(t);
  }, [toast]);

  // Called once the card has finished animating off-screen.
  const handleSwiped = useCallback(
    async (profile: PublicProfile, action: SwipeAction) => {
      // Optimistic: drop the card immediately so the next one is instant.
      setProfiles((list) => list?.filter((p) => p.id !== profile.id) ?? null);
      showToast(action === "like" ? `You liked ${profile.name} 💚` : `Passed on ${profile.name}`, action);

      try {
        const res = await api.swipe(profile.id, action);
        if (res.matched && res.match) {
          setMatch(res.match);
          setMatchCount((n) => n + 1);
        }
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
  const left = profiles?.length ?? 0;

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start justify-between px-5 pb-3 pt-5">
        <div>
          <h1 className="text-[32px] font-black leading-none tracking-tight">
            Discover<span className="text-coy">.</span>
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-zinc-500">
            {profiles === null
              ? "Finding people…"
              : left > 0
                ? `${left} ${left === 1 ? "person" : "people"} to meet`
                : "That's everyone for now"}
          </p>
        </div>
        <Link
          href="/discover/matches"
          className="relative flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3.5 py-1.5 text-sm font-bold shadow-chunk-sm transition hover:-translate-y-0.5 hover:shadow-chunk active:translate-y-0 active:shadow-none"
        >
          <span className="text-coy">♥</span> Matches
          {matchCount > 0 && (
            <motion.span
              key={matchCount}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-ink bg-coy px-1 text-[11px] font-black"
            >
              {matchCount}
            </motion.span>
          )}
        </Link>
      </header>

      <section className="relative mx-5 mb-1 min-h-0 flex-1" aria-live="polite">
        {loadError && (
          <EmptyState
            bg="bg-peach"
            emoji="😕"
            title="Couldn't load profiles"
            text={loadError}
            action={<ChunkyButton onClick={retry}>Try again</ChunkyButton>}
          />
        )}

        {!loadError && profiles === null && (
          <div className="absolute inset-0 animate-pulse rounded-[28px] border-2 border-ink bg-lilac shadow-chunk-lg" />
        )}

        {profiles?.length === 0 && (
          <EmptyState
            bg="bg-lilac"
            emoji="✨"
            title="You're all caught up"
            text="You've seen everyone for now. New people show up here as they join."
            action={
              <div className="flex flex-col items-center gap-4">
                <Link
                  href="/discover/matches"
                  className="rounded-full border-2 border-ink bg-coy px-6 py-2.5 font-black shadow-chunk transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  See your matches
                </Link>
                <button
                  onClick={startOver}
                  className="text-xs font-bold text-zinc-500 underline underline-offset-2 hover:text-ink"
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
            className="absolute inset-0 translate-y-2 rotate-[-3deg] scale-[0.96] overflow-hidden rounded-[28px] border-2 border-ink bg-lilac"
            aria-hidden
          >
            <Photo src={next.photo} name={next.name} className="h-full w-full opacity-50" />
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
              initial={{ opacity: 0, y: -10, rotate: -4 }}
              animate={{ opacity: 1, y: 0, rotate: -2 }}
              exit={{ opacity: 0, y: -6 }}
              className={`pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold shadow-chunk-sm ${
                toast.tone === "like" ? "bg-mint" : toast.tone === "pass" ? "bg-white" : "bg-peach"
              }`}
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="flex items-end justify-center gap-10 pb-3 pt-5">
        <ActionButton
          label="Pass"
          disabled={!top || !!match}
          onClick={() => topCard.current?.swipe("pass")}
          className="h-16 w-16 bg-white text-2xl"
        >
          ✕
        </ActionButton>
        <ActionButton
          label="Like"
          disabled={!top || !!match}
          onClick={() => topCard.current?.swipe("like")}
          className="h-[72px] w-[72px] bg-coy text-3xl"
        >
          ♥
        </ActionButton>
      </div>
      <p className="hidden pb-2 text-center text-xs font-semibold text-zinc-400 md:block">
        Drag the card, or use ← and → keys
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
    <div className="flex flex-col items-center gap-1.5">
      <button
        aria-label={label}
        title={label}
        className={`flex items-center justify-center rounded-full border-2 border-ink font-black shadow-chunk transition hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-30 disabled:hover:translate-y-0 ${className}`}
        {...props}
      >
        {children}
      </button>
      <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">{label}</span>
    </div>
  );
}

function ChunkyButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="rounded-full border-2 border-ink bg-coy px-6 py-2.5 font-black shadow-chunk transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
      {...props}
    />
  );
}

function EmptyState({
  bg,
  emoji,
  title,
  text,
  action,
}: {
  bg: string;
  emoji: string;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border-2 border-ink px-8 text-center shadow-chunk-lg ${bg}`}
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-ink bg-white text-4xl shadow-chunk">
        {emoji}
      </div>
      <h2 className="mt-5 text-2xl font-black tracking-tight">{title}</h2>
      <p className="mt-2 text-sm font-medium text-zinc-600">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}
