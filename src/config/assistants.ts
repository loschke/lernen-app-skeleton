export const assistantConfig = {
  /** Model ID im AI Gateway Format: provider/model */
  model: "anthropic/claude-sonnet-4-6",
  /** Maximale Output-Tokens pro Antwort (hoeher als Sidebar-Chat) */
  maxTokens: 4096,
  /** Temperatur */
  temperature: 0.7,
  /** Default-Experte wenn keiner gewaehlt */
  defaultExpert: "general",
  /** Ob der Assistant als Link in der Sidebar-Navigation erscheint */
  showInNavigation: true,
  /** Label fuer den Navigation-Link */
  navigationLabel: "Assistent",
  /** Zeichengrenze ab der "Als Artifact oeffnen" angeboten wird */
  artifactThreshold: 500,
} as const
