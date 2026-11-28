"use client";

import { useState } from "react";

const gradients = [
  "from-pink-500 to-orange-400",
  "from-violet-500 to-fuchsia-400",
  "from-sky-500 to-indigo-500",
  "from-emerald-500 to-teal-400",
];

/** Profile photo with a coloured-initial fallback if the image can't load. */
export default function Photo({
  src,
  name,
  className = "",
}: {
  src: string;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const g = gradients[name.charCodeAt(0) % gradients.length];
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br ${g} font-semibold text-white ${className}`}
        style={{ containerType: "size" }}
        role="img"
        aria-label={name}
      >
        <span className="text-[40cqmin] leading-none">{name[0]}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- placeholder photos from an external host
    <img
      src={src}
      alt={name}
      draggable={false}
      onError={() => setFailed(true)}
      className={`object-cover select-none ${className}`}
    />
  );
}
