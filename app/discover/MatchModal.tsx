"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import type { Match } from "@/lib/types";
import Photo from "../components/Photo";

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
          className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-pink-600/95 via-fuchsia-700/95 to-[#0b0b10] px-8 text-center backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.h2
            id="match-title"
            className="text-4xl font-extrabold italic tracking-tight"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
          >
            It&apos;s a match!
          </motion.h2>
          <p className="mt-2 text-pink-100">
            You and {match.profile.name} liked each other.
          </p>

          <div className="mt-8 flex items-center">
            <motion.div
              initial={{ x: -60, rotate: -20, opacity: 0 }}
              animate={{ x: 10, rotate: -8, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
              className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-zinc-800 text-3xl font-bold"
            >
              You
            </motion.div>
            <motion.div
              initial={{ x: 60, rotate: 20, opacity: 0 }}
              animate={{ x: -10, rotate: 8, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
              className="h-28 w-28 overflow-hidden rounded-full border-4 border-white"
            >
              <Photo src={match.profile.photo} name={match.profile.name} className="h-full w-full" />
            </motion.div>
          </div>

          <div className="mt-10 flex w-full flex-col gap-3">
            <Link
              href="/discover/matches"
              className="rounded-full bg-white py-3 font-semibold text-pink-600 transition hover:bg-pink-50"
            >
              View matches
            </Link>
            <button
              onClick={onClose}
              autoFocus
              className="rounded-full border border-white/40 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Keep swiping
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
