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
const FLY_OUT = 520;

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
  const rotate = useTransform(x, [-300, 0, 300], [-16, 0, 16]);
  const likeOpacity = useTransform(x, [20, SWIPE_DISTANCE], [0, 1]);
  const passOpacity = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0]);
  const leaving = useRef(false);

  function flyOut(action: SwipeAction, velocity = 0) {
    if (leaving.current) return;
    leaving.current = true;
    const target = action === "like" ? FLY_OUT : -FLY_OUT;
    animate(x, target, {
      type: "tween",
      duration: 0.28,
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
      className="absolute inset-0 cursor-grab touch-none overflow-hidden rounded-3xl bg-zinc-900 shadow-2xl shadow-black/60 active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      aria-label={`${profile.name}, ${profile.age}`}
    >
      <Photo src={profile.photo} name={profile.name} className="pointer-events-none h-full w-full" />

      {/* Swipe feedback stamps */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute left-5 top-6 -rotate-12 rounded-lg border-4 border-emerald-400 px-3 py-1 text-3xl font-extrabold tracking-wider text-emerald-400"
      >
        LIKE
      </motion.div>
      <motion.div
        style={{ opacity: passOpacity }}
        className="pointer-events-none absolute right-5 top-6 rotate-12 rounded-lg border-4 border-rose-500 px-3 py-1 text-3xl font-extrabold tracking-wider text-rose-500"
      >
        NOPE
      </motion.div>

      <ProfileInfo profile={profile} />
    </motion.article>
  );
}

export function ProfileInfo({ profile }: { profile: PublicProfile }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent px-5 pb-5 pt-24">
      <h2 className="text-2xl font-bold">
        {profile.name} <span className="font-normal text-zinc-300">{profile.age}</span>
      </h2>
      <p className="mt-0.5 text-sm text-zinc-300">
        🎓 {profile.college} · 📍 {profile.city}
      </p>
      <p className="mt-2 text-sm leading-snug text-zinc-100">{profile.bio}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {profile.interests.map((i) => (
          <li key={i} className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs backdrop-blur">
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}
