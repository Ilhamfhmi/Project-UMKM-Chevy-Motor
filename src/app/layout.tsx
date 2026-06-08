import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bengkel Chevy Motor — Sistem Kasir",
  description: "Sistem kasir alat motor & mobil Bengkel Chevy Motor",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={`${geist.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}