"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo } from "react";
import type { Match } from "@/lib/types";
import Photo from "../components/Photo";

const BURST = ["💖", "💕", "✨", "💗", "🎉", "💘"];

/** Hearts that burst out from the centre when the modal opens. */
function HeartBurst({ seed }: { seed: string }) {
  const pieces = useMemo(() => {
    const base = [...seed].reduce((a, c) => a + c.charCodeAt(0), 7);
    // Deterministic pseudo-random in [0, 1) per (piece, slot).
    const rand = (i: number, k: number) => {
      const v = Math.sin(base * 12.9898 + i * 78.233 + k * 37.719) * 43758.5453;
      return v - Math.floor(v);
    };
    return Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2 + rand(i, 0) * 0.4;
      const dist = 140 + rand(i, 1) * 120;
      return {
        emoji: BURST[i % BURST.length],
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        rotate: rand(i, 2) * 120 - 60,
        delay: 0.15 + rand(i, 3) * 0.15,
        size: 18 + rand(i, 4) * 16,
      };
    });
  }, [seed]);

  return (
    <div className="pointer-events-none absolute left-1/2 top-[42%]" aria-hidden>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{ fontSize: p.size }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: 1, opacity: 0, rotate: p.rotate }}
          transition={{ duration: 1.3, delay: p.delay, ease: "easeOut" }}
        >
          {p.emoji}
        </motion.span>
      ))}
    </div>
  );
}

export default function MatchModal({
  match,
  onClose,
}: {
  match: Match | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {match && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-title"
          className="absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden bg-lilac px-7 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <HeartBurst seed={match.profile.id} />

          <motion.p
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="rounded-full border-2 border-ink bg-butter px-3 py-1 text-xs font-black uppercase tracking-widest shadow-chunk-sm"
          >
            It&apos;s mutual
          </motion.p>

          <motion.h2
            id="match-title"
            className="mt-4 text-5xl font-black leading-[0.95] tracking-tight"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 13, delay: 0.08 }}
          >
            It&apos;s a<br />
            match<span className="text-coy">!</span>
          </motion.h2>

          <div className="mt-8 flex items-center">
            <motion.div
              initial={{ x: -80, rotate: -25, opacity: 0 }}
              animate={{ x: 12, rotate: -8, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.15 }}
              className="flex h-32 w-28 items-center justify-center rounded-3xl border-2 border-ink bg-butter text-2xl font-black shadow-chunk"
            >
              You
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 12, delay: 0.45 }}
              className="z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-coy text-xl shadow-chunk-sm"
            >
              ♥
            </motion.div>
            <motion.div
              initial={{ x: 80, rotate: 25, opacity: 0 }}
              animate={{ x: -12, rotate: 8, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.15 }}
              className="h-32 w-28 overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-chunk"
            >
              <Photo src={match.profile.photo} name={match.profile.name} className="h-full w-full" />
            </motion.div>
          </div>

          <p className="mt-7 text-base font-semibold">
            You and <b>{match.profile.name}</b> liked each other.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3">
            <Link
              href="/discover/matches"
              className="rounded-full border-2 border-ink bg-coy py-3 font-black shadow-chunk transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              View matches
            </Link>
            <button
              onClick={onClose}
              autoFocus
              className="rounded-full border-2 border-ink bg-white py-3 font-black shadow-chunk transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Keep swiping
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
