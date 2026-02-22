import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Viewport Frame */}
      <div
        className="pointer-events-none fixed inset-0 z-50 border-[5px] border-primary"
        aria-hidden="true"
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-8">
        <Image
          src="/images/Logo-LernenDiy_transparent-dark.png"
          alt="lernen.diy"
          width={120}
          height={28}
          className="h-6 w-auto"
          priority
        />
        <Link
          href="/api/auth/sign-in"
          className="micro-label transition-colors hover:text-foreground"
        >
          Anmelden
        </Link>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col justify-center px-6 pb-20 sm:px-8 lg:px-20">
        {/* Subtle radial glow */}
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 70% 40% at 30% 0%, oklch(0.92 0.04 195 / 0.4) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />

        <p className="micro-label mb-6 flex items-center gap-2">
          <span className="inline-block size-1.5 rounded-full bg-primary" />
          lernen.diy
        </p>

        <h1 className="headline-black mb-6 max-w-3xl text-4xl leading-[1.08] tracking-tighter sm:text-5xl lg:text-6xl">
          Praxisorientierte KI-Lernmodule
          <span className="text-primary">.</span>
        </h1>

        <p className="mb-10 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
          Wähle ein Modul und lerne durch praktische Anwendung.
        </p>

        <div>
          <Link
            href="/api/auth/sign-in"
            className="inline-flex items-center gap-2 bg-foreground px-7 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
          >
            Jetzt starten
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t px-6 py-8 sm:px-8">
        <div className="flex items-center justify-between">
          <p className="micro-label">
            lernen.diy — Praxisorientierte KI-Lernmodule
          </p>
          <p className="micro-label">© 2026</p>
        </div>
      </footer>
    </div>
  )
}
