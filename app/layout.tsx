import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

// Basliklar/fiyat rakamlari: Playfair Display; govde ve admin: Inter.
// next/font build sirasinda gomer; calisma aninda dis cagri yapilmaz.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "RandevuPro Erkek Kuaförü — Kadıköy",
  description:
    "2015'ten beri Kadıköy'de usta işi saç kesimi, sakal tıraşı ve cilt bakımı. Online randevu alın, sıra beklemeyin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
