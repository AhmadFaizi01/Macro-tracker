"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, BarChart2, Target, Settings, Weight } from "lucide-react";

const NAV = [
  { href: "/",          label: "Home",     icon: Home      },
  { href: "/log",       label: "Log",      icon: BookOpen  },
  { href: "/analytics", label: "Stats",    icon: BarChart2 },
  { href: "/goals",     label: "Goals",    icon: Target    },
  { href: "/weight",    label: "Weight",   icon: Weight    },
  { href: "/settings",  label: "Settings", icon: Settings  },
];

export function TopNav() {
  const pathname = usePathname();
  return (
    <aside
      className="hidden md:flex"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: 220,
        zIndex: 40,
        flexDirection: "column",
        background: "var(--bg-card)",
        borderRight: "1px solid var(--border)",
        padding: "0",
        overflowY: "auto",
      }}
    >
      {/* Logo */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "24px 20px 20px",
        borderBottom: "1px solid var(--border)",
      }}>
        <div style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          background: "var(--accent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="5.5" stroke="#0E0E10" strokeWidth="2"/>
            <path d="M8 5v3.5l2.5 2.5" stroke="#0E0E10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2 }}>MacroTrack</p>
          <p style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 1 }}>Nutrition tracker</p>
        </div>
      </div>

      {/* Nav items */}
      <nav style={{ padding: "12px 10px", flex: 1 }}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: 10,
                marginBottom: 2,
                textDecoration: "none",
                background: active ? "var(--accent-dim)" : "transparent",
                color: active ? "var(--accent)" : "var(--text-secondary)",
                transition: "background 0.15s, color 0.15s",
                fontSize: 14,
                fontWeight: active ? 600 : 400,
              }}
            >
              <Icon
                size={18}
                strokeWidth={active ? 2.5 : 1.8}
                style={{ flexShrink: 0 }}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom of sidebar */}
      <div style={{
        padding: "16px 20px",
        borderTop: "1px solid var(--border)",
      }}>
        <p style={{ fontSize: 11, color: "var(--text-tertiary)" }}>MacroTrack v1.0</p>
        <p style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 2 }}>All data stored locally</p>
      </div>
    </aside>
  );
}
