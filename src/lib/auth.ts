import { getLogtoContext } from "@logto/next/server-actions"
import { logtoConfig } from "./logto"

export interface AppUser {
  id: string
  email?: string
  name?: string
  avatar?: string
  username?: string
}

export async function getUser(): Promise<AppUser | null> {
  try {
    const context = await getLogtoContext(logtoConfig, {
      fetchUserInfo: true,
    })

    if (!context.isAuthenticated) {
      return null
    }

    // userInfo enthält die vollständigen Profildaten (Name, E-Mail, Avatar)
    // claims enthält nur die ID-Token Claims (oft nur sub)
    const userInfo = context.userInfo
    const claims = context.claims

    return {
      id: claims?.sub ?? userInfo?.sub ?? "",
      email: userInfo?.email ?? claims?.email ?? undefined,
      name: userInfo?.name ?? claims?.name ?? undefined,
      avatar: userInfo?.picture ?? claims?.picture ?? undefined,
      username: userInfo?.username ?? undefined,
    }
  } catch {
    // Auth nicht konfiguriert oder Session ungültig
    return null
  }
}
