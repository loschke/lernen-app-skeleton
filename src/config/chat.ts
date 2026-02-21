export const chatConfig = {
  /** Model ID im AI Gateway Format: provider/model */
  model: "anthropic/claude-sonnet-4-6",
  /** Maximale Output-Tokens pro Antwort */
  maxTokens: 1024,
  /** Temperatur: leicht kreativ, aber fokussiert */
  temperature: 0.7,
  /** Welcher Guide aus src/content/guides/ geladen wird */
  guidePath: "ai-design",
  /** Name des Experten im Chat-Panel Header */
  expertName: "KI-Design Experte",
  /** Emoji des Experten im Chat-Panel Header */
  expertEmoji: "🎨",
} as const
