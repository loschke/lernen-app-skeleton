# Plan: lernen-app-skeleton Scaffolding

## Kontext

Das Projekt `lernen-app-skeleton` ist ein wiederverwendbares Next.js App-Skeleton für die lernen.diy Lernplattform. Aktuell existieren nur BRIEFING.md, CLAUDE.md und PLAN.md — kein Code. Ziel ist das vollständige Scaffolding der App-Shell inkl. Sidebar, Header, Auth-Vorbereitung, DB-Setup und Platzhalter-Seiten.

---

## Architektur-Entscheidungen

Folgende Entscheidungen weichen vom ursprünglichen Briefing ab oder konkretisieren es:

| Thema | Entscheidung | Begründung |
|-------|-------------|------------|
| **Next.js Version** | 16 (aktuell stabil) | Turbopack Default, proxy statt middleware, async APIs |
| **Dark Mode** | ❌ Kein Dark Mode, kein Toggle | Komplexitätsreduktion; kann später ergänzt werden |
| **Breadcrumb** | ❌ Nicht benötigt | Max. zweistufige Navigation, kein Mehrwert |
| **Landing Page** | ✅ Public Marketing-Page auf `/` | Kontext zur App, CTA für Anmeldung |
| **Auth-Architektur** | Proxy schützt `(app)` Routes, Landing ist public | Skeleton funktioniert mit Dev-Bypass auch ohne Logto-Credentials |
| **Middleware → Proxy** | `proxy.ts` statt `middleware.ts` | Next.js 16 Breaking Change, Node.js Runtime (besser für Auth) |
| **Sidebar Collapse** | shadcn/ui Standard (`collapsible="icon"`) | Kein Custom-Verhalten, Standard-Defaults |
| **Tailwind v4** | CSS-first mit `@theme` Direktiven | Kein `tailwind.config.ts` |
| **ESLint** | ESLint CLI direkt (kein `next lint`) | `next lint` in Next.js 16 entfernt |
| **Font** | Noto Sans via `next/font/google` | DSGVO-konform, self-hosted |

---

## Phase 1: Projekt-Initialisierung

### 1.1 Next.js erstellen
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
```
> `--yes` überspringt Prompts. Falls Konflikte mit existierenden Dateien: docs/ Ordner und CLAUDE.md sichern.

### 1.2 Next.js 16 Anpassungen prüfen
- `package.json` Scripts: kein `--turbopack` Flag nötig (ist Default in v16)
- ESLint: Flat Config prüfen (Next.js 16 Standard)
- `next.config.ts`: Turbopack-Config auf Top-Level (nicht mehr unter `experimental`)

### 1.3 shadcn/ui initialisieren
```bash
npx shadcn@latest init -y
```
> `-y` verwendet Defaults (new-york Style). Danach prüfen, dass `components.json` korrekt auf `src/` zeigt.

### 1.4 shadcn/ui Komponenten installieren
```bash
npx shadcn@latest add sidebar button dropdown-menu avatar separator sheet tooltip badge
```
> **Hinweis:** `breadcrumb` wird NICHT installiert (nicht benötigt).

### 1.5 Weitere Dependencies
```bash
npm install @logto/next lucide-react
npm install drizzle-orm @neondatabase/serverless
npm install -D drizzle-kit
```
> **Hinweis:** `@logto/next` Kompatibilität mit Next.js 16 bei Installation prüfen. Falls Probleme: Auth-Check manuell im Proxy, `@logto/next` nur für Sign-In/Sign-Out/Callback.

---

## Phase 2: Konfiguration & Grundstruktur

### 2.1 Dateien erstellen

| Datei | Zweck |
|-------|-------|
| `src/config/navigation.ts` | Sidebar-Navigation (Demo: AI-Design Module) |
| `src/config/apps.ts` | App-Switcher Links |
| `src/types/index.ts` | Shared TypeScript Types (NavItem, NavSection, AppLink) |
| `src/lib/logto.ts` | Logto Config |
| `src/lib/auth.ts` | getUser() Helper |
| `src/lib/db/index.ts` | Drizzle Client |
| `src/lib/db/schema.ts` | Platzhalter-Schema (users Tabelle) |
| `drizzle.config.ts` | Drizzle Kit Config |
| `.env.example` | Alle Env-Variablen (ohne Werte) |

### 2.2 globals.css anpassen
- **Nur Light Mode** — keine Dark-Mode-Variablen, kein `.dark` Selector
- Primary-Farben im Blau/Teal-Bereich (vertrauenswürdig, lernorientiert)
- Sidebar: Leicht getönter Hintergrund
- Tailwind v4: `@theme` Direktiven statt `tailwind.config.ts`

### 2.3 Root Layout (`src/app/layout.tsx`)
- **Noto Sans** via `next/font/google` (self-hosted, DSGVO-konform)
- Metadata setzen (title, description)
- HTML `lang="de"`
- Kein ThemeProvider nötig (kein Dark Mode)
- **Kein** `SidebarProvider` auf Root-Ebene (nur im App-Layout)

### 2.4 package.json Scripts ergänzen
```json
{
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:push": "drizzle-kit push",
  "db:studio": "drizzle-kit studio"
}
```
> **Hinweis:** `next lint` existiert in Next.js 16 nicht mehr. ESLint direkt als Script einrichten falls gewünscht.

---

## Phase 3: Layout-Komponenten

### 3.1 App-Shell (`src/components/layout/app-shell.tsx`)
- `SidebarProvider` + `SidebarInset` aus shadcn/ui
- Enthält AppSidebar + AppHeader + `<main>{children}</main>`

### 3.2 App-Sidebar (`src/components/layout/app-sidebar.tsx`)
7 Sektionen von oben nach unten:
1. **Logo** — "lernen.diy" mit Link zu `https://lernen.diy`
2. **App-Switcher** — DropdownMenu mit Apps aus `config/apps.ts`
3. **Separator**
4. **Modul-Navigation** — aus `config/navigation.ts`, mit Icon + Titel + Description + Badge
5. **Spacer** (flex-grow)
6. **Secondary Navigation** — Einstellungen etc.
7. **User Area** — Avatar, Name/Email, Logout

Verwendet shadcn/ui `Sidebar`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton` etc.

Collapsed State: `collapsible="icon"` — nur Icons + Tooltips sichtbar (shadcn/ui Standard-Verhalten).

### 3.3 App-Header (`src/components/layout/app-header.tsx`)
- Links: `SidebarTrigger` (Hamburger-Button zum Auf-/Zuklappen)
- Rechts: Platz für spätere Aktionen (leer im Skeleton)
- Höhe ~56px, dezente border-bottom
- **Kein Breadcrumb, kein Theme Toggle**

### 3.4 App-Switcher (`src/components/layout/app-switcher.tsx`)
- DropdownMenu mit allen lernen.diy Apps
- Aktuelle App hervorgehoben (active: true)
- Im collapsed State: nur Icon/Emoji sichtbar

### 3.5 Nav-Modules (`src/components/layout/nav-modules.tsx`)
- Iteriert über `navigation` aus Config
- Zeigt Sections mit Label + Items (Icon, Title, Description, Badge)
- Active State basierend auf `usePathname()`

### 3.6 Nav-User (`src/components/layout/nav-user.tsx`)
- Server Component holt User via `getUser()`
- Eingeloggt: Avatar (Initialen-Fallback) + Name + Email + Logout-Button
- Nicht eingeloggt: "Anmelden"-Button (Fallback, sollte in Production nicht vorkommen da Proxy schützt)
- Sign-In/Sign-Out via Server Actions Pattern

---

## Phase 4: Routing & Seiten

### 4.1 Landing Page (`src/app/page.tsx`)
- **Public** — kein Auth erforderlich, keine App-Shell
- Marketing-Content: Kurzbeschreibung der App, Features, CTA "Jetzt starten" / "Anmelden"
- Eigenständiges Layout ohne Sidebar/Header
- Responsive, visuell ansprechend

### 4.2 App Route Group (`src/app/(app)/layout.tsx`)
- Importiert und rendert `AppShell`
- Alle Modul-Seiten werden als children gerendert
- **Geschützt** durch Proxy (Auth required)

### 4.3 Platzhalter-Seiten
Jede Seite: zentriertes Layout mit Emoji + Titel + Beschreibung

| Route | Titel | Emoji |
|-------|-------|-------|
| `/(app)/` oder redirect | Dashboard/Welcome | 🎓 |
| `/(app)/module-1` | 4K Framework | ✨ |
| `/(app)/module-2` | Kamera Sandbox | 📸 |
| `/(app)/module-3` | Übungen | 🎯 |
| `/(app)/settings` | Einstellungen | ⚙️ |

### 4.4 Auth API Routes
- `src/app/api/auth/sign-in/route.ts` — Logto Sign-In Redirect
- `src/app/api/auth/sign-out/route.ts` — Logto Sign-Out
- `src/app/api/auth/callback/route.ts` — OIDC Callback Handler

> **Wichtig:** Die exakte API von `@logto/next` muss bei der Implementierung gegen die aktuelle Doku geprüft werden. Async Request APIs in Next.js 16 beachten (`cookies()`, `headers()` sind nur noch async).

### 4.5 Proxy (`src/proxy.ts`)
- **Ersetzt `middleware.ts`** (Next.js 16 Breaking Change)
- Export: `export function proxy()` (nicht `middleware()`)
- Runtime: Node.js (Default in v16, besser für Auth-Checks)
- Schützt alle `(app)` Routes — Redirect zu Sign-In wenn keine Session
- **Dev-Bypass:** Wenn `LOGTO_APP_ID` nicht gesetzt → alles durchlassen (Skeleton lokal testbar ohne Auth)
- Public Routes: `/`, `/api/auth/*`, Static Assets

```typescript
// src/proxy.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Public routes — kein Auth nötig
  if (
    pathname === '/' ||
    pathname.startsWith('/api/auth')
  ) {
    return NextResponse.next()
  }

  // Dev-Bypass: Ohne Logto-Credentials alles durchlassen
  if (!process.env.LOGTO_APP_ID) {
    return NextResponse.next()
  }

  // Protected routes: Session-Cookie prüfen
  // Cookie-Name kann je nach @logto/next Version variieren
  const hasSession = request.cookies.has('logto-session')

  if (!hasSession) {
    return NextResponse.redirect(new URL('/api/auth/sign-in', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
}
```

---

## Phase 5: Feinschliff & Verifikation

### 5.1 Aufräumen
- Default Next.js Boilerplate entfernen (Default page.tsx Content, unnötige Styles)
- Prüfen: keine ungenutzten Dependencies
- `.env.local` in `.gitignore` (sollte schon sein)

### 5.2 TypeScript Check
```bash
npx tsc --noEmit
```

### 5.3 Dev Server Test
```bash
npm run dev
```

### 5.4 Checkliste verifizieren
- [ ] Dev Server startet auf localhost:3000
- [ ] Landing Page sichtbar auf `/` (public, ohne Shell)
- [ ] Sidebar sichtbar mit Demo-Navigation auf App-Routes
- [ ] Sidebar collapse/expand funktioniert (Desktop, shadcn/ui Standard)
- [ ] Mobile: Hamburger öffnet Sidebar als Sheet
- [ ] App-Switcher Dropdown zeigt Demo-Links
- [ ] Navigation zwischen Platzhalter-Seiten funktioniert
- [ ] Active State in Sidebar korrekt
- [ ] App zeigt nur Light Mode (kein Dark Mode Toggle)
- [ ] Auth-Buttons sichtbar (Flow erst mit echten Credentials)
- [ ] Ohne `LOGTO_APP_ID`: App-Routes frei zugänglich (Dev-Bypass)
- [ ] .env.example existiert mit allen Variablen
- [ ] TypeScript kompiliert ohne Fehler

---

## Hinweise zur Implementierung

### Next.js 16 spezifische Anpassungen
1. **`proxy.ts` statt `middleware.ts`** — Export `proxy()`, Node.js Runtime
2. **Turbopack ist Default** — kein `--turbopack` Flag in Scripts
3. **Async Request APIs** — `cookies()`, `headers()`, `params`, `searchParams` sind nur noch async (kein synchroner Zugriff)
4. **`next lint` entfernt** — ESLint direkt über CLI
5. **ESLint Flat Config** — `eslint.config.js` statt `.eslintrc`
6. **React 19.2** — View Transitions, `useEffectEvent` verfügbar

### Abweichungen vom Briefing
1. **Kein Dark Mode** — Weder Theme Toggle noch `.dark` CSS-Variablen
2. **Kein Breadcrumb** — Header zeigt nur SidebarTrigger
3. **Tailwind v4**: Kein `tailwind.config.ts` — CSS-first mit `@theme` Direktiven
4. **Drizzle Client**: Aktuelle Syntax prüfen — ggf. `drizzle({ client: sql, schema })` statt `drizzle(sql, { schema })`
5. **@logto/next API**: Bei Implementierung aktuelle Doku und Next.js 16 Kompatibilität prüfen
6. **Landing Page**: Briefing erwähnt nur "Welcome-Seite oder Redirect" — wir bauen eine Marketing Landing Page

### Auth & DB zum Start
- **Logto**: Wird über `@logto/next` SDK eingebunden. Auth-Buttons und Routes werden vorbereitet, funktionieren aber erst mit echten Credentials in `.env.local`. Der Dev-Bypass im Proxy sorgt dafür, dass die App ohne Credentials vollständig navigierbar ist.
- **Neon DB**: Wird als Code-Platzhalter angelegt (Schema, Client), aber zum Start NICHT benötigt. Keine DB-Verbindung nötig für die Skeleton-Shell.

### Reihenfolge wichtig
- Phase 1 muss komplett abgeschlossen sein bevor Phase 2 beginnt (Dependencies müssen installiert sein)
- Phase 2 (Config/Types) vor Phase 3 (Komponenten), da Komponenten die Configs importieren
- Phase 3 vor Phase 4 (Seiten), da Seiten das Layout nutzen
- Phase 5 erst ganz am Ende

### Kritische Dateien
- `src/config/navigation.ts` — Herzstück der Wiederverwendbarkeit
- `src/components/layout/app-sidebar.tsx` — Komplexeste Komponente
- `src/proxy.ts` — Auth-Guard mit Dev-Bypass
- `src/app/layout.tsx` — Root Layout
- `src/app/(app)/layout.tsx` — App Shell Integration
- `src/app/page.tsx` — Public Landing Page
