"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/log", label: "Log" },
  { href: "/library", label: "Library" },
  { href: "/analytics", label: "Analytics" },
  { href: "/goals", label: "Goals" },
  { href: "/weight", label: "Weight" },
  { href: "/more", label: "More" },
  { href: "/settings", label: "Settings" },
];

export function TopNav() {
  const pathname = usePathname();

  return (
    <header
      className="hidden md:flex fixed top-0 left-0 right-0 z-40 items-center gap-1 border-b border-[var(--border)] bg-[var(--bg-card)] px-4"
      style={{ height: "var(--nav-height-top)" }}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mr-4 shrink-0">
        <div className="w-6 h-6 rounded-[6px] bg-[var(--brand)] flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5" stroke="white" strokeWidth="1.5" />
            <path d="M7 4v3l2 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <span className="text-[14px] font-[500] text-[var(--text-primary)]">MacroTrack</span>
      </Link>

      {/* Nav links */}
      {NAV_ITEMS.map(({ href, label }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "px-3 py-1.5 rounded-[var(--radius-sm)] text-[13px] font-[500] transition-colors",
              active
                ? "bg-[var(--brand-light)] text-[var(--brand)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            )}
          >
            {label}
          </Link>
        );
      })}
    </header>
  );
}
