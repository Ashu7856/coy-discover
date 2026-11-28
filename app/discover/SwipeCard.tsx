"use client";

import { animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { useImperativeHandle, useRef, type Ref } from "react";
import Photo from "../components/Photo";
import type { PublicProfile, SwipeAction } from "@/lib/types";

export interface SwipeCardHandle {
  /** Animate the card off-screen (used by the buttons and keyboard). */
  swipe: (action: SwipeAction) => void;
}

const SWIPE_DISTANCE = 110; // px dragged before a release counts as a swipe
const SWIPE_VELOCITY = 600; // or a fast flick
const FLY_OUT = 560;

const chipColors = ["bg-lilac", "bg-butter", "bg-mint", "bg-peach", "bg-sky"];

export default function SwipeCard({
  profile,
  onSwiped,
  ref,
}: {
  profile: PublicProfile;
  onSwiped: (action: SwipeAction) => void;
  ref?: Ref<SwipeCardHandle>;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-14, 0, 14]);
  const likeOpacity = useTransform(x, [20, SWIPE_DISTANCE], [0, 1]);
  const likeScale = useTransform(x, [20, SWIPE_DISTANCE], [0.6, 1]);
  const passOpacity = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0]);
  const passScale = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0.6]);
  const leaving = useRef(false);

  function flyOut(action: SwipeAction, velocity = 0) {
    if (leaving.current) return;
    leaving.current = true;
    animate(x, action === "like" ? FLY_OUT : -FLY_OUT, {
      type: "tween",
      duration: 0.3,
      ease: "easeOut",
      velocity,
    }).then(() => onSwiped(action));
  }

  useImperativeHandle(ref, () => ({ swipe: (action) => flyOut(action) }));

  function handleDragEnd(_: unknown, info: PanInfo) {
    const { offset, velocity } = info;
    if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) flyOut("like", velocity.x);
    else if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) flyOut("pass", velocity.x);
    else animate(x, 0, { type: "spring", stiffness: 500, damping: 30 });
  }

  return (
    <motion.article
      className="absolute inset-0 flex cursor-grab touch-none flex-col overflow-hidden rounded-[28px] border-2 border-ink bg-white shadow-chunk-lg active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.94, y: 12 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      aria-label={`${profile.name}, ${profile.age}`}
    >
      <div className="relative min-h-0 flex-1 border-b-2 border-ink bg-lilac">
        <Photo src={profile.photo} name={profile.name} className="pointer-events-none h-full w-full" />

        {/* Swipe feedback stickers */}
        <motion.div
          style={{ opacity: likeOpacity, scale: likeScale }}
          className="pointer-events-none absolute left-4 top-5 -rotate-12 rounded-2xl border-2 border-ink bg-mint px-4 py-1.5 text-2xl font-black tracking-wide shadow-chunk"
        >
          LIKE 💚
        </motion.div>
        <motion.div
          style={{ opacity: passOpacity, scale: passScale }}
          className="pointer-events-none absolute right-4 top-5 rotate-12 rounded-2xl border-2 border-ink bg-white px-4 py-1.5 text-2xl font-black tracking-wide shadow-chunk"
        >
          NOPE ✕
        </motion.div>

        <span className="absolute bottom-3 left-3 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-bold shadow-chunk-sm">
          📍 {profile.city}
        </span>
      </div>

      <div className="pointer-events-none px-5 pb-5 pt-4">
        <h2 className="text-[26px] font-black leading-none tracking-tight">
          {profile.name}
          <span className="ml-2 font-bold text-zinc-400">{profile.age}</span>
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-zinc-500">🎓 {profile.college}</p>
        <p className="mt-2.5 text-[15px] leading-snug">{profile.bio}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {profile.interests.map((interest, i) => (
            <li
              key={interest}
              className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${chipColors[(i + profile.name.length) % chipColors.length]}`}
            >
              {interest}
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}
