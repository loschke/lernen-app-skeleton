# PRD: Kontextbezogener Experten-Chat

> **Status:** Entscheidungen getroffen — bereit für Implementierung
> **Datum:** 21.02.2026
> **Scope:** Skeleton-Feature für `lernen-app-skeleton`
> **Ziel:** Lernende können modulbezogene Fragen in einem Chat stellen — als säße ein Experte neben ihnen.

---

## 1. Vision

Die lernen.diy Plattform vermittelt KI-Wissen über interaktive Module. Der Experten-Chat ergänzt jedes Modul um einen kontextbezogenen Assistenten, der Fragen zum aktuellen Lerninhalt beantwortet.

Der Chat ist ein **Skeleton-Feature**: Er wird einmal gebaut und steht allen Apps zur Verfügung, die auf dem Skeleton basieren. Apps die keinen Chat brauchen, lassen ihn über ein Feature-Flag deaktiviert.

### Kernprinzipien

- **Config-driven:** Chat-Kontext, Quick Questions und Modell werden über Dateien im Repo konfiguriert, nicht über Code-Änderungen.
- **Opt-in pro App:** Feature-Flag steuert ob der Chat in einer App verfügbar ist.
- **Opt-in pro Modul:** Nur Module mit hinterlegtem Kontext zeigen den Chat an.
- **Token-ökonomisch:** System Prompts sind modular aufgebaut — nur der relevante Kontext wird mitgeschickt.
- **Session-basiert:** Kein Persistenz-Overhead im Skeleton. Apps können das selbst erweitern.

---

## 2. Feature-Flag

Der Chat ist über eine zentrale Konfiguration aktivier- und deaktivierbar.

```typescript
// src/config/features.ts
export const features = {
  chat: {
    enabled: true,           // false → kein Chat-Button, kein Panel, keine API Route aktiv
  },
  // Weitere Feature-Flags für zukünftige Skeleton-Features
} as const;
```

Wenn `features.chat.enabled === false`:
- Header-Button wird nicht gerendert
- ChatProvider rendert keine Children-Wrapper
- Chat API Route gibt 404 zurück
- Kein toter UI-Code sichtbar

Das Feature-Flag wird an genau einer Stelle geprüft. Kein `if (chatEnabled)` verstreut über 15 Dateien.

---

## 3. Layout

### Desktop (≥ 1024px): Side-by-Side

```
┌──────────┬──────────────────┬───────────┐
│          │  Header    [Frage stellen]    │
│ Sidebar  ├──────────────────┬───────────┤
│ (links)  │                  │  Chat     │
│          │  Content Area    │  Panel    │
│  280px   │  (flex, shrinks) │  400px    │
│          │                  │           │
└──────────┴──────────────────┴───────────┘
```

- Chat-Panel hat feste Breite (400px).
- Content-Bereich schrumpft via Flexbox automatisch.
- Panel wird conditional gerendert — wenn geschlossen, nimmt Content volle Breite ein.
- Kein Resizing, kein Drag. Feste Breite.

### Tablet (768–1023px): Overlay

- Chat öffnet als Sheet von rechts (shadcn `Sheet`-Komponente).
- Content bleibt in voller Breite darunter.
- Breite: 80% des Viewports.

### Mobile (< 768px): Fullscreen Sheet

- Chat öffnet als Fullscreen-Overlay von unten/rechts.
- Zurück-Button oder Swipe zum Schließen.

---

## 4. Chat-Trigger

### Desktop

Ein echter Button im Header, rechts neben Settings/User-Avatar:

```
[💬 Frage stellen]
```

- Icon (MessageCircle oder ähnlich) + Text-Label "Frage stellen"
- Toggle-Verhalten: Klick öffnet Panel, erneuter Klick schließt es
- Button wird nur gerendert wenn `features.chat.enabled === true` UND das aktuelle Modul einen `chatContext` hat

### Mobile

Gleicher Button, gleiche Position, aber nur als Icon ohne Text-Label.

### Kein Chat verfügbar

Wenn das aktuelle Modul keinen Chat-Kontext hat (z.B. Settings-Seite), wird der Button ausgeblendet. Kein disabled State, kein Grau — einfach nicht da.

---

## 5. System Prompt Architektur

### Modularer Aufbau

Der System Prompt wird aus bis zu drei Teilen zusammengesetzt:

```
System Prompt = Guide-Rolle + Guide-Kontext + Modul-Kontext (optional)
```

| Teil | Inhalt | Wann geladen |
|---|---|---|
| **Guide-Rolle** | Experten-Persona, Ton, Verhaltensregeln | Immer |
| **Guide-Kontext** | Übergreifende Konzepte, Terminologie, Plattform-Hinweise | Immer |
| **Modul-Kontext** | Spezifisches zum aktuellen Modul (Lernziele, Konzepte, Übungen) | Nur wenn User in einem Modul ist |

### Vorteile

- **Token-ökonomisch:** Nur der relevante Kontext wird pro Nachricht mitgeschickt. Nicht der Kontext aller Module.
- **Wartbar:** Jeder Kontext ist eine eigene Datei. Änderung am 4K Framework betrifft nur `4k-framework.md`.
- **Skeleton-kompatibel:** Neue App → neue Dateien im `content/`-Verzeichnis, fertig.

### Dateistruktur

```
src/content/
├── guides/
│   └── ai-design/                        ← Ein Guide pro App
│       ├── system.md                     ← Guide-Rolle + übergreifender Kontext
│       ├── modules/
│       │   ├── 4k-framework.md           ← Modul-spezifischer Kontext
│       │   ├── kamera-sandbox.md
│       │   └── uebungen.md
│       └── questions/
│           ├── 4k-framework.json         ← Quick Questions pro Modul
│           ├── kamera-sandbox.json
│           └── uebungen.json
```

### Beispiel: system.md

```markdown
Du bist ein erfahrener Experte für KI-gestützte Bildgenerierung und visuelles Design.

## Deine Rolle
- Du unterstützt Lernende der lernen.diy Plattform beim Verständnis von AI-Design Konzepten.
- Du erklärst verständlich, mit praktischen Beispielen.
- Du beziehst dich auf die Inhalte des aktuellen Moduls.

## Tonalität
- Freundlich und ermutigend, aber nicht überschwänglich.
- Du behandelst Lernende als neugierige Erwachsene, nicht als Anfänger.
- Fachbegriffe verwendest du, erklärst sie aber beim ersten Mal.

## Einschränkungen
- Du beantwortest nur Fragen die zum Thema AI-Design und Bildgenerierung passen.
- Bei Off-Topic Fragen verweist du freundlich auf den Themenbereich.
```

### Beispiel: modules/4k-framework.md

```markdown
## Aktueller Modul-Kontext: 4K Framework

Der Lernende befindet sich im Modul "4K Framework" — einem systematischen Ansatz für die Erstellung von Bildgenerierungs-Prompts.

### Die 4 Ks
- **Konzept:** Die zentrale Idee und das Motiv
- **Kontext:** Setting, Umgebung, Stimmung
- **Komposition:** Bildaufbau, Perspektive, Ausschnitt
- **Kreativität:** Stil, Medium, künstlerische Referenzen

### Lernziele dieses Moduls
- Verstehen warum strukturierte Prompts bessere Ergebnisse liefern
- Die 4 Ks eigenständig auf neue Bildideen anwenden können
- Unterschied zwischen vagen und präzisen Prompts erkennen
```

### Beispiel: questions/4k-framework.json

```json
[
  {
    "text": "Was bedeutet das K für Konzept genau?",
    "category": "basics"
  },
  {
    "text": "Kannst du mir ein Beispiel für einen vollständigen 4K Prompt zeigen?",
    "category": "examples"
  },
  {
    "text": "In welcher Reihenfolge sollte ich die 4 Ks aufbauen?",
    "category": "workflow"
  }
]
```

---

## 6. Modell-Konfiguration

Das AI-Modell ist pro App/Guide konfigurierbar mit einem sinnvollen Default.

```typescript
// src/config/chat.ts
export const chatConfig = {
  model: "claude-sonnet-4-6",           // Default: Sonnet 4.6
  maxTokens: 1024,                       // Max Output Tokens pro Antwort
  temperature: 0.7,                      // Leicht kreativ, aber fokussiert
  guidePath: "ai-design",               // Welcher Guide geladen wird
} as const;
```

- **Default-Modell:** Claude Sonnet 4.6 (`claude-sonnet-4-6`). Beste Balance aus Qualität und Kosten für einen Lern-Tutor.
- **Überschreibbar:** Eine App die günstigere Antworten braucht, setzt `model: "claude-haiku-4-5"`.
- **Provider:** Anthropic via `@ai-sdk/anthropic`. Vercel AI SDK macht einen späteren Provider-Wechsel einfach.

---

## 7. Technische Architektur

### Abhängigkeiten

```bash
npm install ai @ai-sdk/anthropic
```

### Neue Dateien

```
src/
├── app/
│   └── api/
│       └── chat/
│           └── route.ts                  # Chat API Route (Streaming)
├── components/
│   └── chat/
│       ├── chat-provider.tsx             # Context Provider (Chat-State)
│       ├── chat-panel.tsx                # Rechtes Panel (Container)
│       ├── chat-header.tsx               # Panel-Header (Experten-Name + Close)
│       ├── chat-messages.tsx             # Nachrichten-Liste (scrollbar)
│       ├── chat-message-bubble.tsx       # Einzelne Nachricht (User/AI)
│       ├── chat-input.tsx                # Eingabefeld + Senden-Button
│       ├── chat-suggestions.tsx          # Quick Question Chips (leerer Chat)
│       └── chat-trigger.tsx              # Header-Button "Frage stellen"
├── hooks/
│   └── use-module-context.ts             # Hook: aktuellen Modul-Kontext ermitteln
├── lib/
│   └── chat/
│       ├── load-system-prompt.ts         # .md Dateien laden und zusammenbauen
│       └── load-questions.ts             # Quick Questions aus JSON laden
├── config/
│   ├── features.ts                       # Feature-Flags (chat.enabled)
│   └── chat.ts                           # Chat-Konfiguration (Modell, Guide)
└── content/
    └── guides/
        └── ai-design/                    # Guide-Content (siehe Abschnitt 5)
            ├── system.md
            ├── modules/
            └── questions/
```

### API Route

```typescript
// src/app/api/chat/route.ts
import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { getUser } from "@/lib/auth";
import { chatConfig } from "@/config/chat";
import { features } from "@/config/features";
import { loadSystemPrompt } from "@/lib/chat/load-system-prompt";

export async function POST(req: Request) {
  // Feature-Flag Check
  if (!features.chat.enabled) {
    return new Response("Chat is disabled", { status: 404 });
  }

  // Auth-Check (Pflicht)
  const user = await getUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { messages, moduleSlug } = await req.json();

  // System Prompt zusammenbauen
  const systemPrompt = await loadSystemPrompt(
    chatConfig.guidePath,
    moduleSlug   // optional — null wenn kein Modul aktiv
  );

  const result = streamText({
    model: anthropic(chatConfig.model),
    system: systemPrompt,
    messages,
    maxTokens: chatConfig.maxTokens,
    temperature: chatConfig.temperature,
  });

  return result.toDataStreamResponse();
}
```

### System Prompt Loader

```typescript
// src/lib/chat/load-system-prompt.ts
import fs from "fs/promises";
import path from "path";

export async function loadSystemPrompt(
  guidePath: string,
  moduleSlug?: string | null
): Promise<string> {
  const basePath = path.join(process.cwd(), "src/content/guides", guidePath);

  // 1. Guide-Rolle + Guide-Kontext (immer)
  const systemContent = await fs.readFile(
    path.join(basePath, "system.md"),
    "utf-8"
  );

  // 2. Modul-Kontext (optional)
  let moduleContent = "";
  if (moduleSlug) {
    try {
      moduleContent = await fs.readFile(
        path.join(basePath, "modules", `${moduleSlug}.md`),
        "utf-8"
      );
    } catch {
      // Modul-Datei nicht gefunden → kein Modul-Kontext
    }
  }

  return [systemContent, moduleContent].filter(Boolean).join("\n\n---\n\n");
}
```

### Frontend Integration

```typescript
// In chat-panel.tsx (Client Component)
"use client";
import { useChat } from "ai/react";
import { useModuleContext } from "@/hooks/use-module-context";

export function ChatPanel() {
  const { moduleSlug } = useModuleContext();

  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: "/api/chat",
    body: {
      moduleSlug,
    },
  });

  // ... Panel-UI
}
```

### App-Shell Integration

```typescript
// src/components/layout/app-shell.tsx
export async function AppShell({ children }: AppShellProps) {
  const user = await getUser();

  return (
    <SidebarProvider>
      <ChatProvider>
        <TooltipProvider>
          <AppSidebar />
          <SidebarInset>
            <AppHeader user={user} />
            <div className="flex flex-1 overflow-hidden">
              <main className="flex-1 overflow-y-auto p-6">
                {children}
              </main>
              <ChatPanel />
            </div>
          </SidebarInset>
        </TooltipProvider>
      </ChatProvider>
    </SidebarProvider>
  );
}
```

---

## 8. Chat-Panel UX

### Aufbau

```
┌─────────────────────────────┐
│ 🎨 KI-Design Experte      ✕ │  ← Header: Experten-Name aus Config + Close
├─────────────────────────────┤
│                              │
│  ┌────────────────────────┐  │  ← Quick Questions (nur bei leerem Chat)
│  │ Was bedeutet das K…?   │  │
│  └────────────────────────┘  │
│  ┌────────────────────────┐  │
│  │ Zeig mir ein Beispiel… │  │
│  └────────────────────────┘  │
│                              │
│  ─ ─ ─ Nachrichten ─ ─ ─   │
│                              │
│  👤 "Wie funktioniert       │  ← User-Nachricht
│      das K für Kontext?"     │
│                              │
│  🎨 "Das K für Kontext      │  ← AI-Antwort (Streaming)
│      beschreibt den..."      │
│                              │
├─────────────────────────────┤
│ [Deine Frage...]        [➤] │  ← Input + Send
└─────────────────────────────┘
```

### Verhalten

- **Quick Questions:** Werden als klickbare Chips angezeigt, wenn der Chat leer ist. Klick füllt das Eingabefeld und sendet die Frage. Verschwinden nach der ersten Nachricht.
- **Streaming:** AI-Antworten werden tokenweise gestreamt (Vercel AI SDK Default).
- **Auto-Scroll:** Chat scrollt automatisch nach unten bei neuen Nachrichten.
- **Loading State:** Während die AI antwortet, ist der Send-Button deaktiviert und ein Ladeindikator sichtbar.
- **Markdown:** AI-Antworten werden als Markdown gerendert (Fett, Listen, Code-Blöcke). Dafür `react-markdown` oder ähnliches.

### Modulwechsel

Wenn der User das Modul wechselt und den Chat erneut öffnet, startet ein frischer Chat mit dem neuen Modul-Kontext. Kein Hinweis-Dialog, kein Bestätigungs-Popup. Der Chat ist flüchtig und kontextbezogen — das ist by design.

---

## 9. Sicherheit

### Auth-Check (Pflicht)

Die Chat API Route prüft bei jedem Request ob der User eingeloggt ist. Unauthentifizierte Requests werden mit 401 abgelehnt. Ohne Auth-Check kann jeder der die URL kennt das Anthropic-Budget verbrennen.

### Frontend Rate Limit

Einfache Begrenzung auf Client-Seite:

```typescript
const MAX_MESSAGES_PER_SESSION = 50;
```

- Zählt gesendete Nachrichten in der aktuellen Browser-Session.
- Bei Erreichen des Limits: Eingabefeld deaktiviert, Hinweis "Du hast das Limit für diese Sitzung erreicht."
- Kein serverseitiges Limit im Skeleton. Apps die härtere Limits brauchen, implementieren serverseitige Checks selbst.

### Input Sanitization

- Maximale Nachrichtenlänge: 2000 Zeichen (Frontend + Backend-Check).
- Kein HTML-Rendering von User-Input.

---

## 10. Skeleton-Kompatibilität

### Was pro App angepasst wird

| Datei / Verzeichnis | Anpassung |
|---|---|
| `src/config/features.ts` | `chat.enabled` auf `true` oder `false` setzen |
| `src/config/chat.ts` | Modell, Guide-Pfad, Tokens konfigurieren |
| `src/content/guides/<guide>/` | Guide-Rolle, Modul-Kontexte, Quick Questions pflegen |
| `.env.local` | `ANTHROPIC_API_KEY` setzen |

### Was identisch bleibt

- Alle Chat-Komponenten (`components/chat/`)
- API Route (`app/api/chat/route.ts`)
- System Prompt Loader (`lib/chat/`)
- Hooks (`hooks/use-module-context.ts`)
- Layout-Integration in App-Shell

### Opt-out Szenarien

**App ohne Chat:** `features.chat.enabled = false` → Kein Button, kein Panel, API Route gibt 404. Null sichtbare Auswirkung.

**Modul ohne Chat:** Modul hat keine Datei in `content/guides/<guide>/modules/` → Header-Button wird auf dieser Route ausgeblendet. Andere Module behalten ihren Chat.

---

## 11. Nicht im Scope

Folgende Features sind bewusst **nicht** Teil des Skeletons. Apps können sie selbst implementieren.

| Feature | Begründung |
|---|---|
| Chat-Persistenz (DB) | App-spezifische Entscheidung. Skeleton liefert Session-only. |
| Chat-History (alte Unterhaltungen) | Setzt Persistenz voraus. |
| Credits-System / serverseitiges Rate Limiting | Setzt Bezahlmodell voraus. |
| Multi-Modal (Bilder im Chat) | Modulabhängig, nicht generisch lösbar. |
| RAG (Modul-Inhalte als Wissensquelle) | Hohe Komplexität, eigenes Feature-Paket. |
| Feedback-Buttons (👍/👎) | Nice-to-have, aber nicht Skeleton-relevant. |
| Resizable Panel | Komplexität steht nicht im Verhältnis zum Nutzen. |
| Export (PDF/Markdown) | Setzt Persistenz voraus. |

---

## 12. Implementierungsreihenfolge

1. Feature-Flag Infrastruktur (`config/features.ts`)
2. Chat-Konfiguration (`config/chat.ts`)
3. Content-Struktur anlegen (`content/guides/ai-design/`)
4. System Prompt Loader (`lib/chat/load-system-prompt.ts`)
5. Chat API Route mit Auth-Check (`app/api/chat/route.ts`)
6. ChatProvider + State Management (`components/chat/chat-provider.tsx`)
7. Chat-Panel UI-Komponenten (Panel, Messages, Input, Bubbles)
8. Quick Questions laden und rendern
9. Header-Button "Frage stellen" (Desktop + Mobile)
10. Side-by-Side Layout in App-Shell integrieren
11. Responsive Verhalten (Tablet Sheet, Mobile Fullscreen)
12. Frontend Rate Limit
13. Markdown-Rendering in AI-Antworten
