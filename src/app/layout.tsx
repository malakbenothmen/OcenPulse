import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Toaster } from "sonner";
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

export const metadata: Metadata = {
  title: { default: "Ocean Pulse — Surf. Connect. Protect.", template: "%s · Ocean Pulse" },
  description:
    "Turn every ocean experience into an opportunity to protect the ocean: log sessions, report observations, run beach campaigns and challenges together.",
};

export const viewport: Viewport = {
  themeColor: "#071B2C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster theme="dark" position="top-center" richColors closeButton />
        <EasterEgg />
      </body>
    </html>
  );
}
