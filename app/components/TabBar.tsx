"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  {
    href: "/",
    label: "Home",
    isActive: (p: string) => p === "/",
    icon: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />,
  },
  {
    href: "/discover",
    label: "Discover",
    isActive: (p: string) => p.startsWith("/discover"),
    icon: (
      <>
        <rect x="6.5" y="3.5" width="12" height="16" rx="2.5" transform="rotate(8 12.5 11.5)" />
        <path d="M12.3 14.6s-3-1.8-3-3.8a1.6 1.6 0 0 1 3-.9 1.6 1.6 0 0 1 3 .9c0 2-3 3.8-3 3.8Z" />
      </>
    ),
  },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 justify-around border-t-2 border-ink bg-white px-6 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
      {tabs.map((tab) => {
        const active = tab.isActive(pathname);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className="group flex flex-col items-center gap-1 text-xs font-bold"
          >
            <span
              className={`flex h-9 w-16 items-center justify-center rounded-full border-2 transition-all ${
                active
                  ? "border-ink bg-coy text-ink shadow-chunk-sm"
                  : "border-transparent text-zinc-500 group-hover:text-ink"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinejoin="round"
                aria-hidden
              >
                {tab.icon}
              </svg>
            </span>
            <span className={active ? "text-ink" : "text-zinc-500"}>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
