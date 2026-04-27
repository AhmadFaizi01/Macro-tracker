import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Outfit, Cormorant_Garamond } from "next/font/google";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300","400","500","600"], variable: "--font-serif", display: "swap" });
import { TopNav } from "@/components/layout/top-nav";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ToastRegion } from "@/components/layout/toast-region";
import { QueryProvider } from "@/components/layout/query-provider";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { GlobalAddFoodSheet } from "@/components/add-food-sheet";
import { SwipeLayout } from "@/components/layout/swipe-layout";
import { OnboardingGate } from "@/components/layout/onboarding-gate";
import { GlassFilter } from "@/components/layout/glass-filter";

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
    <html lang="en" data-theme="obsidian" className={`${outfit.variable} ${cormorant.variable}`}>
      <body>
        <QueryProvider>
          <ThemeProvider>
            <GlassFilter />
            <OnboardingGate />
            <TopNav />
            <SwipeLayout>{children}</SwipeLayout>
            <BottomNav />
            <GlobalAddFoodSheet />
            <ToastRegion />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
