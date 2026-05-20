import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hitungin - Atur uang sampai gajian berikutnya",
  description:
    "Hitungin membantu kamu membagi uang berdasarkan tanggal, pengeluaran tetap, dan target nabung agar keuangan harian lebih terkontrol.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
