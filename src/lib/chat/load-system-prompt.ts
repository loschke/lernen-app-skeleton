import fs from "fs/promises"
import path from "path"

export async function loadSystemPrompt(
  guidePath: string,
  moduleSlug?: string | null
): Promise<string> {
  const basePath = path.join(process.cwd(), "src/content/guides", guidePath)

  // Guide-Rolle + übergreifender Kontext (immer)
  const systemContent = await fs.readFile(
    path.join(basePath, "system.md"),
    "utf-8"
  )

  // Modul-Kontext (optional)
  let moduleContent = ""
  if (moduleSlug) {
    try {
      moduleContent = await fs.readFile(
        path.join(basePath, "modules", `${moduleSlug}.md`),
        "utf-8"
      )
    } catch {
      // Modul-Datei nicht gefunden → kein Modul-Kontext
    }
  }

  return [systemContent, moduleContent].filter(Boolean).join("\n\n---\n\n")
}
