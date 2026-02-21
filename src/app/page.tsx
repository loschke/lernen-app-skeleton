import Link from "next/link"
import { ArrowRight, Sparkles, Camera, Target } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Viewport Frame — Petrol Border als echtes Element */}
      <div
        className="pointer-events-none fixed inset-0 z-50 border-[5px] border-primary md:border-[5px]"
        aria-hidden="true"
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎓</span>
          <span className="text-sm font-bold tracking-tight">lernen.diy</span>
        </div>
        <nav className="flex items-center gap-6">
          <a
            href="https://lernen.diy"
            className="micro-label transition-colors hover:text-foreground"
          >
            Alle Module
          </a>
          <Link
            href="/api/auth/sign-in"
            className="micro-label transition-colors hover:text-foreground"
          >
            Anmelden
          </Link>
          <Link
            href="/api/auth/sign-in"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Jetzt starten
            <ArrowRight className="size-3.5" />
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative px-8 pb-20 pt-16 sm:px-12 sm:pt-24 lg:px-20 lg:pt-32">
          {/* Subtle radial glow */}
          <div
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background: "radial-gradient(ellipse 70% 40% at 30% 0%, oklch(0.92 0.04 195 / 0.4) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />

          {/* Micro Label */}
          <p className="micro-label mb-6 flex items-center gap-2">
            <span className="inline-block size-1.5 rounded-full bg-primary" />
            Lernmodul · AI-Design · lernen.diy
          </p>

          {/* Hero Headline — font-black with Accent Dot */}
          <h1 className="mb-6 max-w-4xl text-5xl font-black leading-[1.05] tracking-tighter sm:text-6xl lg:text-7xl">
            Lerne KI-Bildgenerierung{" "}
            <em className="font-serif not-italic">praxisnah</em>
            <span className="text-primary">.</span>
          </h1>

          {/* Subline */}
          <p className="mb-10 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Entdecke die Grundlagen der KI-Bildgenerierung mit dem 4K Framework,
            experimentiere in der Kamera Sandbox und vertiefe dein Wissen mit
            praktischen Übungen.
          </p>

          {/* CTAs */}
          <div className="flex items-center gap-6">
            <Link
              href="/api/auth/sign-in"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              Kostenlos starten
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="https://lernen.diy"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              Alle Module ansehen
              <span className="ml-0.5">→</span>
            </a>
          </div>
        </section>

        {/* Features */}
        <section className="border-t px-8 py-20 sm:px-12 sm:py-24 lg:px-20">
          <div className="mx-auto max-w-5xl">
            <p className="micro-label mb-3 flex items-center gap-2">
              <span className="inline-block size-1.5 rounded-full bg-primary" />
              Was dich erwartet
            </p>
            <h2 className="mb-14 text-3xl font-black tracking-tight sm:text-4xl">
              Drei Module, ein Ziel<span className="text-primary">.</span>
            </h2>

            <div className="grid gap-5 sm:grid-cols-3">
              {[
                {
                  icon: Sparkles,
                  tag: "Theorie",
                  tagColor: "bg-primary",
                  title: "4K Framework",
                  text: "Lerne die vier Dimensionen der KI-Bildgenerierung kennen und wende sie systematisch an.",
                },
                {
                  icon: Camera,
                  tag: "Praxis",
                  tagColor: "bg-chart-2",
                  title: "Kamera Sandbox",
                  text: "Experimentiere interaktiv mit verschiedenen Kameraeinstellungen und sieh sofort die Ergebnisse.",
                },
                {
                  icon: Target,
                  tag: "Vertiefung",
                  tagColor: "bg-chart-4",
                  title: "Praktische Übungen",
                  text: "Vertiefe dein Wissen mit gezielten Aufgaben und erhalte direktes Feedback.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="glass-card transition-lift p-6"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center bg-primary/10">
                      <feature.icon className="size-5 text-primary" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                      <span className={`inline-block size-1.5 rounded-full ${feature.tagColor}`} />
                      {feature.tag}
                    </span>
                  </div>
                  <h3 className="mb-2 text-base font-bold tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {feature.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t px-8 py-8">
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
