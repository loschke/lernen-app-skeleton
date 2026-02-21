# Briefing: lernen-app-skeleton

> **Ziel:** Reusable Next.js App-Skeleton für die lernen.diy Lernplattform.
> **Repo-Name:** `lernen-app-skeleton`
> **Workflow:** Dieses Repo wird für jede neue Lern-App geklont. Navigation und Content-Bereiche werden ausgetauscht, die Shell bleibt identisch.
> **Demo-Content:** Für Demonstrationszwecke wird die Sidebar mit Platzhalter-Navigation der AI-Design App befüllt (4K Framework, Sandbox, Übungen). Diese Inhalte dienen nur zur Veranschaulichung der Struktur.

> **⚠️ Hinweis:** Dieses Briefing wurde nach Review aktualisiert. Abweichungen vom Original sind im Abschnitt "Architektur-Entscheidungen" am Ende dokumentiert.

---

## 1. Projekt-Setup

### Stack

| Layer         | Technologie                 | Version / Details                                                            |
| ------------- | --------------------------- | ---------------------------------------------------------------------------- |
| Framework     | Next.js (App Router)        | v16 stable, TypeScript                                                       |
| Styling       | Tailwind CSS v4 + shadcn/ui | Light mode only (kein Dark Mode)                                             |
| UI Components | shadcn/ui                   | Sidebar, DropdownMenu, Button, Avatar, Separator, Sheet, Tooltip, Badge      |
| Auth          | Logto OIDC                  | `@logto/next` (Server Actions pattern)                                       |
| Database      | Neon (Serverless Postgres)  | Drizzle ORM, für spätere Business-Daten (Credits, Fortschritt)               |
| Storage       | Cloudflare R2               | S3-kompatibel, für Assets und User-Generated Content                         |
| Hosting       | Vercel                      | Ein Projekt pro Subdomain                                                    |
| AI SDK        | **Vercel**                  |                                                                              |

### Initialisierung

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

Danach:

- shadcn/ui initialisieren (`npx shadcn@latest init`)
- Benötigte Komponenten installieren (siehe Abschnitt 3)
- `@logto/next` installieren
- `drizzle-orm` + `@neondatabase/serverless` installieren
- Light mode only konfigurieren (kein Dark Mode)

### Tailwind / Theme

- **Nur Light Mode.** Kein Dark Mode, kein Theme Toggle.
- Brand-Farben werden über CSS Custom Properties in `globals.css` definiert (shadcn-Konvention).
- Tailwind v4: CSS-first mit `@theme` Direktiven (kein `tailwind.config.ts`).
- Font: Noto Sans via `next/font/google` (self-hosted, DSGVO-konform).

---

## 2. App-Shell Architektur

### Layout-Struktur

```
┌─────────────────────────────────────────────────┐
│ ┌──────────┐ ┌──────────────────────────────────┐│
│ │          │ │ Header (SidebarTrigger + Actions)  ││
│ │          │ ├──────────────────────────────────┤│
│ │ Sidebar  │ │                                  ││
│ │          │ │         Content Area              ││
│ │          │ │         (children)                ││
│ │          │ │                                  ││
│ │          │ │                                  ││
│ └──────────┘ └──────────────────────────────────┘│
└─────────────────────────────────────────────────┘
```

### Responsive Verhalten

- **Desktop (≥ 1024px):** Sidebar permanent sichtbar, 280px breit, collapsible auf Icon-Breite (~60px).
- **Tablet (768–1023px):** Sidebar standardmäßig collapsed (Icon-Modus), kann ausgeklappt werden.
- **Mobile (< 768px):** Sidebar als Sheet (Overlay) via Hamburger-Button im Header. Verwendet die shadcn `Sheet`-Komponente.

Die shadcn/ui `Sidebar`-Komponente handhabt Desktop/Mobile automatisch. Diese nutzen, nicht selbst bauen.

---

## 3. Komponenten-Struktur

### Zu installierende shadcn/ui Komponenten

```bash
npx shadcn@latest add sidebar button dropdown-menu avatar separator sheet tooltip badge
```

### Dateistruktur

```
src/
├── app/
│   ├── layout.tsx                    # Root Layout mit SidebarProvider
│   ├── page.tsx                      # Dashboard / Welcome
│   ├── (app)/                        # Route Group für authentifizierte Seiten
│   │   ├── layout.tsx                # AppShell (Sidebar + Header + Content)
│   │   ├── module-1/
│   │   │   └── page.tsx              # Platzhalter: "4K Framework"
│   │   ├── module-2/
│   │   │   └── page.tsx              # Platzhalter: "Kamera Sandbox"
│   │   ├── module-3/
│   │   │   └── page.tsx              # Platzhalter: "Übungen"
│   │   └── settings/
│   │       └── page.tsx              # Platzhalter: User-Einstellungen
│   └── api/
│       └── auth/
│           ├── sign-in/route.ts      # Logto sign-in trigger
│           ├── sign-out/route.ts     # Logto sign-out trigger
│           └── callback/route.ts     # Logto OIDC callback
├── components/
│   ├── layout/
│   │   ├── app-shell.tsx             # Wrapper: Sidebar + Header + main
│   │   ├── app-sidebar.tsx           # Sidebar mit allen Sektionen
│   │   ├── app-header.tsx            # Header mit SidebarTrigger
│   │   ├── app-switcher.tsx          # Dropdown: Links zu anderen lernen.diy Apps
│   │   ├── nav-modules.tsx           # Modul-Navigation (Icons + Label + Description)
│   │   └── nav-user.tsx              # User-Bereich unten (Avatar, Name, Logout)
│   └── ui/                           # shadcn/ui generierte Komponenten
├── lib/
│   ├── logto.ts                      # Logto Config + Helper
│   ├── auth.ts                       # getUser() Helper (Token parsen, User-Daten)
│   ├── db/
│   │   ├── index.ts                  # Drizzle Client (Neon)
│   │   └── schema.ts                 # DB Schema (initial leer, Platzhalter)
│   └── utils.ts                      # cn() und sonstige Utilities
├── config/
│   ├── navigation.ts                 # Sidebar-Navigation Definition (austauschbar!)
│   └── apps.ts                       # App-Switcher Links (alle lernen.diy Apps)
└── types/
    └── index.ts                      # Shared TypeScript Types
```

### Wichtig: Navigation als Config

Die Sidebar-Navigation wird NICHT hart codiert, sondern über eine Config-Datei gesteuert. Das ist der zentrale Punkt für Wiederverwendbarkeit.

```typescript
// src/config/navigation.ts
import { Sparkles, Camera, Target, FlaskConical, Settings } from "lucide-react";

export interface NavItem {
  title: string;
  description?: string;       // Kurzbeschreibung unter dem Titel
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;             // z.B. "Neu", "Beta"
  disabled?: boolean;
}

export interface NavSection {
  label: string;              // Abschnitts-Überschrift
  items: NavItem[];
}

// --- Demo-Content: AI-Design App ---
// Bei neuem Projekt diese Datei austauschen

export const navigation: NavSection[] = [
  {
    label: "Lernpfad",
    items: [
      {
        title: "4K Framework",
        description: "Prompts systematisch aufbauen",
        href: "/module-1",
        icon: Sparkles,
      },
      {
        title: "Kamera Sandbox",
        description: "Perspektive & Ausschnitt üben",
        href: "/module-2",
        icon: Camera,
      },
    ],
  },
  {
    label: "Übungen",
    items: [
      {
        title: "Reverse Detective",
        description: "Vom Bild zum Prompt",
        href: "/module-3",
        icon: Target,
        badge: "Neu",
      },
      {
        title: "Prompt Detox",
        description: "Chaos-Prompts reparieren",
        href: "/module-3",
        icon: FlaskConical,
      },
    ],
  },
];

export const secondaryNavigation: NavItem[] = [
  {
    title: "Einstellungen",
    href: "/settings",
    icon: Settings,
  },
];
```

```typescript
// src/config/apps.ts
export interface AppLink {
  name: string;
  description: string;
  href: string;
  icon?: string;              // Emoji oder Lucide Icon Name
  active?: boolean;           // Aktuelle App hervorheben
}

export const apps: AppLink[] = [
  {
    name: "AI-Design",
    description: "Prompts für Bildgenerierung",
    href: "https://ai-design.lernen.diy",
    icon: "🎨",
    active: true,             // Wird pro App gesetzt
  },
  {
    name: "Weitere Module",
    description: "Kommt bald",
    href: "#",
    icon: "🧩",
  },
];
```

---

## 4. Sidebar Design

Die Sidebar soll einladend und visuell ansprechend sein, nicht nur eine Textliste.

### Sektionen (von oben nach unten)

1. **Plattform-Logo + Name:** "lernen.diy" mit Logo/Icon. Klick führt zur Hauptseite `lernen.diy`.
2. **App-Switcher:** Dropdown (shadcn `DropdownMenu`) mit Links zu allen lernen.diy Subdomains. Zeigt die aktuelle App an. Beim Klick navigiert der Browser zur anderen Subdomain.
3. **Separator**
4. **Modul-Navigation:** Aus `config/navigation.ts`. Jeder Eintrag zeigt Icon + Titel + optionale Kurzbeschreibung. Active-State visuell hervorheben. Badges für "Neu" / "Beta" möglich.
5. **Spacer** (flex-grow, drückt den Rest nach unten)
6. **Secondary Navigation:** Einstellungen etc.
7. **User-Bereich:** Avatar (Initialen-Fallback), Name/Email, Dropdown mit Logout. Wenn nicht eingeloggt: Sign-In Button.

### Collapsed State (Icon-Modus)

Im collapsed State (Desktop toggle oder Tablet default):

- Nur Icons sichtbar
- Tooltips mit dem Titel beim Hover
- User-Bereich zeigt nur Avatar
- App-Switcher zeigt nur das aktuelle App-Icon

---

## 5. Header Design

- **Links:** `SidebarTrigger` (Hamburger-Button zum Auf-/Zuklappen)
- **Rechts:** Platz für spätere Aktionen (leer im Skeleton)
- Höhe: ca. 56px
- Visuell subtil, nicht dominant. Borderline-Bottom oder dezenter Shadow.
- **Kein Breadcrumb** (max. zweistufige Navigation, kein Mehrwert)
- **Kein Theme Toggle** (kein Dark Mode)

---

## 6. Logto Auth Integration

### Verwendetes Pattern: `@logto/next` Server Actions (App Router)

**WICHTIG:** Es gibt zwei Patterns in der Logto-Doku. Verwende das **Server Actions Pattern** für App Router, NICHT das Pages Router Pattern mit `LogtoClient`.

### Konfiguration

```typescript
// src/lib/logto.ts
import { LogtoNextConfig } from "@logto/next";

export const logtoConfig: LogtoNextConfig = {
  appId: process.env.LOGTO_APP_ID!,
  appSecret: process.env.LOGTO_APP_SECRET!,
  endpoint: process.env.LOGTO_ENDPOINT!,          // https://auth.lernen.diy
  baseUrl: process.env.LOGTO_BASE_URL!,            // https://ai-design.lernen.diy
  cookieSecret: process.env.LOGTO_COOKIE_SECRET!,  // Min. 32 Zeichen!
  cookieSecure: process.env.NODE_ENV === "production",
};
```

### Auth Helper

```typescript
// src/lib/auth.ts
import { getLogtoContext } from "@logto/next/server-actions";
import { logtoConfig } from "./logto";

export async function getUser() {
  const { isAuthenticated, claims } = await getLogtoContext(logtoConfig);

  if (!isAuthenticated || !claims) {
    return null;
  }

  return {
    id: claims.sub,
    email: claims.email as string | undefined,
    name: claims.name as string | undefined,
    picture: claims.picture as string | undefined,
    // Später erweiterbar um Organization, Roles etc.
  };
}
```

### Sign-In / Sign-Out (Server Actions in Komponenten)

```typescript
// In einer Server Component (z.B. nav-user.tsx parent)
import { signIn, signOut } from "@logto/next/server-actions";
import { logtoConfig } from "@/lib/logto";

// Sign-In als Server Action übergeben:
<SignInButton onSignIn={async () => {
  "use server";
  await signIn(logtoConfig);
}} />

// Sign-Out analog:
<SignOutButton onSignOut={async () => {
  "use server";
  await signOut(logtoConfig);
}} />
```

Die Buttons selbst sind Client Components (`"use client"`) die `onClick` auf die übergebene Server Action mappen.

### Callback Route

```typescript
// src/app/api/auth/callback/route.ts
import { handleSignInCallback } from "@logto/next/server-actions";
import { logtoConfig } from "@/lib/logto";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  await handleSignInCallback(logtoConfig, request.nextUrl.searchParams);
  return new Response(null, {
    status: 302,
    headers: { Location: "/" },
  });
}
```

> **Hinweis:** Die exakte Callback-Implementierung kann sich je nach `@logto/next`-Version unterscheiden. Prüfe die offizielle Doku unter https://docs.logto.io/quick-starts/next-app-router für die aktuelle API.

### Proxy (Auth-Guard)

> **Next.js 16:** `middleware.ts` wurde in `proxy.ts` umbenannt. Die Funktion heißt `proxy()` statt `middleware()`. Default Runtime ist jetzt Node.js (nicht Edge).

```typescript
// src/proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes — kein Auth nötig
  if (
    pathname === "/" ||
    pathname.startsWith("/api/auth")
  ) {
    return NextResponse.next();
  }

  // Dev-Bypass: Ohne Logto-Credentials alles durchlassen
  if (!process.env.LOGTO_APP_ID) {
    return NextResponse.next();
  }

  // Protected routes: Session-Cookie prüfen
  const hasSession = request.cookies.has("logto-session");

  if (!hasSession) {
    return NextResponse.redirect(new URL("/api/auth/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
```

**Architektur:**
- `/` (Landing Page) → **Public**, kein Auth
- `/(app)/*` (App-Features) → **Protected**, Auth required
- `/api/auth/*` → **Public**, Auth-Endpoints
- **Dev-Bypass:** Wenn `LOGTO_APP_ID` nicht gesetzt → alle Routes frei zugänglich

---

## 7. Datenbank (Neon + Drizzle)

### Setup

Die Datenbank wird jetzt vorbereitet, aber erst später aktiv genutzt (Credits, Fortschritt, User-Daten).

```typescript
// src/lib/db/index.ts
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });
```

```typescript
// src/lib/db/schema.ts
import { pgTable, text, integer, timestamp, uuid } from "drizzle-orm/pg-core";

// Platzhalter-Schema. Wird pro App erweitert.
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  logtoId: text("logto_id").notNull().unique(),     // sub claim aus Logto
  email: text("email"),
  credits: integer("credits").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

```typescript
// drizzle.config.ts
import type { Config } from "drizzle-kit";

export default {
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config;
```

### Package.json Scripts

```json
{
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio"
  }
}
```

---

## 8. Environment Variables

```env
# Auth (Logto)
LOGTO_ENDPOINT=https://auth.lernen.diy
LOGTO_APP_ID=
LOGTO_APP_SECRET=
LOGTO_BASE_URL=http://localhost:3000
LOGTO_COOKIE_SECRET=                        # Min. 32 Zeichen, generieren mit: openssl rand -base64 32

# Database (Neon)
DATABASE_URL=

# Storage (Cloudflare R2) — für spätere Nutzung
R2_ENDPOINT=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=lernen-diy-assets
R2_PUBLIC_URL=https://assets.lernen.diy

# AI (für spätere Nutzung)
ANTHROPIC_API_KEY=
FAL_KEY=
```

Erstelle eine `.env.example` mit allen Keys (ohne Werte) und eine `.env.local` in `.gitignore`.

---

## 9. Platzhalter-Seiten

Jede Modul-Route bekommt eine einfache Platzhalter-Seite:

```typescript
// src/app/(app)/module-1/page.tsx
export default function Module1Page() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <div className="text-6xl">✨</div>
      <h1 className="text-2xl font-bold">4K Framework</h1>
      <p className="text-muted-foreground text-center max-w-md">
        Hier entsteht das 4K Prompt Framework Modul.
        Prompts systematisch aufbauen mit Konzept, Kontext, Komposition und Kreativität.
      </p>
    </div>
  );
}
```

Analog für Module 2, 3 und Settings. Jede Seite mit passendem Emoji, Titel und Kurzbeschreibung.

Die Root-Page (`/`) ist eine **öffentliche Landing Page** mit Marketing-Content: Kurzbeschreibung der App, Features-Übersicht und CTA "Jetzt starten" / "Anmelden". Diese Seite hat **kein App-Shell Layout** (keine Sidebar, kein Header).

---

## 10. Checkliste

Nach dem Scaffolding sollte folgendes funktionieren:

- [ ] `npm run dev` startet die App auf localhost:3000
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
- [ ] `.env.example` existiert mit allen Variablen
- [ ] TypeScript kompiliert ohne Fehler
- [ ] Keine ungenutzten Dependencies

---

## 11. Architektur-Entscheidungen (Post-Review)

Folgende Entscheidungen wurden nach dem initialen Briefing im Review getroffen und weichen vom Original ab:

| # | Thema | Original-Briefing | Entscheidung | Begründung |
|---|-------|-------------------|-------------|------------|
| 1 | **Next.js Version** | "Latest stable" | v16 explizit | Turbopack Default, `proxy.ts` statt `middleware.ts`, async APIs |
| 2 | **Dark Mode** | Optional via class strategy | ❌ Komplett entfernt | Komplexitätsreduktion; kein Theme Toggle, kein `next-themes` |
| 3 | **Breadcrumb** | Im Header vorgesehen | ❌ Entfernt | Max. zweistufige Navigation, kein Mehrwert |
| 4 | **Landing Page** | "Welcome-Seite oder Redirect" | Public Marketing-Page auf `/` | Kontext zur App, CTA für Anmeldung |
| 5 | **Auth-Architektur** | Pass-through Middleware | Active Proxy Guard | `(app)` Routes protected, Landing public, Dev-Bypass |
| 6 | **Middleware → Proxy** | `middleware.ts` | `proxy.ts` | Next.js 16 Breaking Change |
| 7 | **`theme-toggle.tsx`** | Vorgesehen | ❌ Entfällt | Kein Dark Mode |
| 8 | **Breadcrumb Komponente** | In shadcn install-list | ❌ Nicht installiert | Nicht benötigt |
| 9 | **ESLint** | Via `next lint` | ESLint CLI direkt | `next lint` in Next.js 16 entfernt |
| 10 | **Sidebar Collapse** | Custom-Verhalten beschrieben | shadcn/ui Standard | `collapsible="icon"`, kein Custom-Code |
