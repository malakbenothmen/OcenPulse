import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { CursorFollower } from "@/components/shared/motion/cursor";
import { SmoothScroll } from "@/components/shared/motion/smooth-scroll";
import { EasterEgg } from "@/features/ocean-quest/components/casino-extras";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["600", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: { default: "Ocean Pulse — Enter the Ocean. Become the Change.", template: "%s · Ocean Pulse" },
  description:
    "Turn every ocean experience into an opportunity to protect the ocean: log sessions, report observations, run beach campaigns and challenges together.",
};

export const viewport: Viewport = {
  themeColor: "#071B2C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${inter.variable} ${barlow.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster theme="dark" position="top-center" richColors closeButton />
        <EasterEgg />
        <SmoothScroll />
        <CursorFollower />
      </body>
    </html>
  );
}
