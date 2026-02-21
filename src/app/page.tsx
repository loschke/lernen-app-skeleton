import Link from "next/link"
import { ArrowRight, Sparkles, Camera, Target } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎓</span>
          <span className="font-semibold">lernen.diy</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link
            href="/api/auth/sign-in"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Anmelden
          </Link>
          <Button asChild>
            <Link href="/api/auth/sign-in">
              Jetzt starten
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="flex flex-col items-center justify-center gap-8 px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-muted px-4 py-1.5 text-sm text-muted-foreground">
            <span>🎨</span>
            <span>AI-Design Lernmodul</span>
          </div>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Lerne KI-Bildgenerierung{" "}
            <span className="text-primary">praxisnah</span>
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Entdecke die Grundlagen der KI-Bildgenerierung mit dem 4K Framework,
            experimentiere in der Kamera Sandbox und vertiefe dein Wissen mit
            praktischen Übungen.
          </p>
          <div className="flex gap-4">
            <Button size="lg" asChild>
              <Link href="/api/auth/sign-in">
                Kostenlos starten
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="https://lernen.diy">Alle Module ansehen</a>
            </Button>
          </div>
        </section>

        <section className="border-t bg-muted/50 px-6 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-12 text-center text-2xl font-semibold">
              Was dich erwartet
            </h2>
            <div className="grid gap-8 sm:grid-cols-3">
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="size-6" />
                </div>
                <h3 className="font-semibold">4K Framework</h3>
                <p className="text-sm text-muted-foreground">
                  Lerne die vier Dimensionen der KI-Bildgenerierung kennen und
                  wende sie systematisch an.
                </p>
              </div>
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Camera className="size-6" />
                </div>
                <h3 className="font-semibold">Kamera Sandbox</h3>
                <p className="text-sm text-muted-foreground">
                  Experimentiere interaktiv mit verschiedenen
                  Kameraeinstellungen und sieh sofort die Ergebnisse.
                </p>
              </div>
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Target className="size-6" />
                </div>
                <h3 className="font-semibold">Praktische Übungen</h3>
                <p className="text-sm text-muted-foreground">
                  Vertiefe dein Wissen mit gezielten Aufgaben und erhalte
                  direktes Feedback.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t px-6 py-8 text-center text-sm text-muted-foreground">
        <p>lernen.diy — Praxisorientierte KI-Lernmodule</p>
      </footer>
    </div>
  )
}
