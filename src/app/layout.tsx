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
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <ThemeProvider>
            <TopNav />
            <main
              className="min-h-dvh"
              style={{
                paddingTop: "var(--nav-height-top)",
                paddingBottom: "var(--nav-height-bottom)",
              }}
            >
              <div className="max-w-3xl mx-auto px-4 py-6 md:py-8">{children}</div>
            </main>
            <BottomNav />
            <ToastRegion />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
