export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-3xl py-12">
      {/* Greeting */}
      <p className="micro-label mb-4 flex items-center gap-2">
        <span className="inline-block size-1.5 rounded-full bg-primary" />
        Dashboard
      </p>
      <h1 className="headline-black text-4xl mb-2">
        Willkommen zurück<span className="text-primary">.</span>
      </h1>
      <p className="text-lg text-muted-foreground mb-12">
        Wähle ein Modul in der Sidebar, um dein Lernen fortzusetzen.
      </p>

      {/* Info Block — KURZFASSUNG style */}
      <div className="rounded-xl border p-6 mb-8">
        <p className="micro-label mb-4">Nächster Schritt</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Du hast noch kein Modul gestartet. Wähle eines der verfügbaren
          Lernmodule in der Sidebar, um mit dem{" "}
          <span className="font-semibold text-foreground">4K Framework</span>,
          der{" "}
          <span className="font-semibold text-foreground">Kamera Sandbox</span>
          {" "}oder den{" "}
          <span className="font-semibold text-foreground">Praktischen Übungen</span>
          {" "}zu beginnen.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card transition-lift rounded-xl p-5">
          <p className="micro-label mb-2">Module</p>
          <p className="text-2xl font-bold tracking-tight">3</p>
          <p className="text-xs text-muted-foreground mt-1">verfügbar</p>
        </div>
        <div className="glass-card transition-lift rounded-xl p-5">
          <p className="micro-label mb-2">Fortschritt</p>
          <p className="text-2xl font-bold tracking-tight">0%</p>
          <p className="text-xs text-muted-foreground mt-1">abgeschlossen</p>
        </div>
        <div className="glass-card transition-lift rounded-xl p-5">
          <p className="micro-label mb-2">Lernzeit</p>
          <p className="text-2xl font-bold tracking-tight">~2h</p>
          <p className="text-xs text-muted-foreground mt-1">geschätzt</p>
        </div>
      </div>
    </div>
  )
}

