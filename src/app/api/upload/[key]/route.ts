import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { getSignedDownloadUrl, deleteFile } from "@/lib/storage"

const KEY_PATTERN = /^[a-zA-Z0-9/_.-]+$/

interface RouteParams {
  params: Promise<{ key: string }>
}

export async function GET(_req: Request, { params }: RouteParams) {
  if (!features.storage.enabled) {
    return new Response("Storage is disabled", { status: 404 })
  }

  const user = await getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { key } = await params
  const decodedKey = decodeURIComponent(key)

  if (!KEY_PATTERN.test(decodedKey)) {
    return new Response("Invalid key", { status: 400 })
  }

  // Scope check: user can only access own files
  if (!decodedKey.startsWith(`uploads/${user.id}/`)) {
    return new Response("Forbidden", { status: 403 })
  }

  try {
    const url = await getSignedDownloadUrl(decodedKey)
    return Response.json({ url })
  } catch {
    console.error("Signed URL error for key:", decodedKey)
    return new Response("Datei nicht gefunden", { status: 404 })
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  if (!features.storage.enabled) {
    return new Response("Storage is disabled", { status: 404 })
  }

  const user = await getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { key } = await params
  const decodedKey = decodeURIComponent(key)

  if (!KEY_PATTERN.test(decodedKey)) {
    return new Response("Invalid key", { status: 400 })
  }

  // Scope check: user can only delete own files
  if (!decodedKey.startsWith(`uploads/${user.id}/`)) {
    return new Response("Forbidden", { status: 403 })
  }

  try {
    await deleteFile(decodedKey)
    return new Response(null, { status: 204 })
  } catch {
    console.error("Delete error for key:", decodedKey)
    return new Response("Loeschen fehlgeschlagen", { status: 500 })
  }
}
