import type { Metadata } from "next"
import { Noto_Sans } from "next/font/google"
import "./globals.css"

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "lernen.diy — AI-Design",
  description:
    "Praxisorientiertes Lernmodul für KI-Bildgenerierung auf lernen.diy",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de">
      <body className={`${notoSans.variable} antialiased`}>{children}</body>
    </html>
  )
}
