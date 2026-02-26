import type { Metadata } from "next"
import { Noto_Sans, Instrument_Serif } from "next/font/google"
import "streamdown/styles.css"
import "./globals.css"

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
})

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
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
      <body className={`${notoSans.variable} ${instrumentSerif.variable} antialiased`}>{children}</body>
    </html>
  )
}
