import type { Metadata, Viewport } from "next";
import "./globals.css";
import { TopNav } from "@/components/layout/top-nav";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ToastRegion } from "@/components/layout/toast-region";
import { QueryProvider } from "@/components/layout/query-provider";
import { ThemeProvider } from "@/components/layout/theme-provider";

export const metadata: Metadata = {
  title: "MacroTrack",
  description: "Beautiful macro tracking app — know what you eat",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "MacroTrack" },
};

export const viewport: Viewport = {
  themeColor: "#D4AF37",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="obsidian">
      <body>
        <QueryProvider>
          <ThemeProvider>
            <TopNav />
            <main className="mobile-layout">
              <div className="content-wrap">
                {children}
              </div>
            </main>
            <BottomNav />
            <ToastRegion />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
