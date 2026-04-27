"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, TrendingUp, UtensilsCrossed, Target } from "lucide-react";
import { useAddFoodStore } from "@/store/add-food";

const LEFT  = [
  { href: "/",          label: "Home",     icon: Home            },
  { href: "/analytics", label: "Progress", icon: TrendingUp      },
];
const RIGHT = [
  { href: "/library",   label: "Foods",    icon: UtensilsCrossed },
  { href: "/goals",     label: "Goals",    icon: Target          },
];

function NavItem({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) {
  const pathname = usePathname();
  const active = href === "/" ? (pathname === "/" || pathname.startsWith("/log")) : pathname.startsWith(href);
  return (
    <Link href={href} style={{
      flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", gap: 4, textDecoration: "none", paddingBottom: 4,
      opacity: active ? 1 : 0.55,
      transform: active ? "scale(1.08)" : "scale(1)",
      transition: "opacity 0.15s, transform 0.15s",
      position: "relative",
      color: active ? "var(--accent)" : "#FFFFFF",
    }}>
      <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
      <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>{label}</span>
      {active && (
        <span style={{
          position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
          width: 18, height: 2, borderRadius: 1, background: "var(--accent)",
        }} />
      )}
    </Link>
  );
}

export function BottomNav() {
  const openSheet = useAddFoodStore(s => s.openSheet);
  return (
    <nav className="md:hidden" style={{
      position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 40,
      background: "#161A1F",
      borderTop: "1px solid rgba(255,255,255,0.10)",
      display: "flex", alignItems: "center",
      height: "var(--nav-height-bottom)",
      paddingBottom: "env(safe-area-inset-bottom, 0px)",
    }}>
      {LEFT.map(item  => <NavItem key={item.href} {...item} />)}

      {/* FAB */}
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <button
          onClick={() => openSheet()}
          style={{
            width: 52, height: 52, borderRadius: 16,
            background: "linear-gradient(145deg, var(--accent), #E6C96E)",
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, color: "#080808", fontWeight: 300,
            boxShadow: "0 0 24px rgba(212,175,55,0.4), 0 6px 20px rgba(0,0,0,0.6)",
            transform: "translateY(-5px)",
            transition: "transform 0.11s, box-shadow 0.11s",
          }}
          onMouseDown={e => (e.currentTarget.style.transform = "translateY(-5px) scale(0.9)")}
          onMouseUp={e   => (e.currentTarget.style.transform = "translateY(-5px) scale(1)")}
        >+</button>
      </div>

      {RIGHT.map(item => <NavItem key={item.href} {...item} />)}
    </nav>
  );
}
