import { handleSignIn } from "@logto/next/server-actions"
import { logtoConfig } from "@/lib/logto"
import { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  await handleSignIn(logtoConfig, new URL(request.url))
}
