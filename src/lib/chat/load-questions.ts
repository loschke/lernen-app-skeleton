import fs from "fs/promises"
import path from "path"

export interface QuickQuestion {
  text: string
  category: string
}

export async function loadQuestions(
  guidePath: string,
  moduleSlug: string
): Promise<QuickQuestion[]> {
  const filePath = path.join(
    process.cwd(),
    "src/content/guides",
    guidePath,
    "questions",
    `${moduleSlug}.json`
  )

  try {
    const content = await fs.readFile(filePath, "utf-8")
    return JSON.parse(content) as QuickQuestion[]
  } catch {
    return []
  }
}
