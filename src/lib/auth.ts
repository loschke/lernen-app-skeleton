import { getLogtoContext } from "@logto/next/server-actions"
import { logtoConfig } from "./logto"

export interface AppUser {
  id: string
  email?: string
  name?: string
  avatar?: string
}

export async function getUser(): Promise<AppUser | null> {
  try {
    const context = await getLogtoContext(logtoConfig)

    if (!context.isAuthenticated || !context.claims) {
      return null
    }

    return {
      id: context.claims.sub,
      email: context.claims.email ?? undefined,
      name: context.claims.name ?? undefined,
      avatar: context.claims.picture ?? undefined,
    }
  } catch {
    // Auth nicht konfiguriert oder Session ungültig
    return null
  }
}
