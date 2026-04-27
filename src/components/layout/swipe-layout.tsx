"use client";
import { useRouter, usePathname } from "next/navigation";
import { useSwipe } from "@/hooks/use-swipe";

const PAGES = ["/", "/analytics", "/library", "/goals"];

export function SwipeLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const idx      = PAGES.indexOf(pathname);

  const handlers = useSwipe(
    () => { if (idx < PAGES.length - 1) router.push(PAGES[idx + 1]); },
    () => { if (idx > 0) router.push(PAGES[idx - 1]); },
  );

  return (
    <main className="mobile-layout" {...(idx >= 0 ? handlers : {})}>
      <div className="content-wrap">{children}</div>
    </main>
  );
}
