import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MarkerBackground } from "@/components/MarkerBackground";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Follow the Research — Class Superlatives",
  description: "Vote for your 2026BA classmates in this year's superlatives!",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ backgroundColor: "#faf5ff" }}>
        <MarkerBackground />
        {children}
      </body>
    </html>
  );
}
