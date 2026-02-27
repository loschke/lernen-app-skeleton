import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { uploadFile } from "@/lib/storage"

export async function POST(req: Request) {
  if (!features.storage.enabled) {
    return new Response("Storage is disabled", { status: 404 })
  }

  const user = await getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return new Response("Invalid form data", { status: 400 })
  }

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return new Response("No file provided", { status: 400 })
  }

  try {
    const result = await uploadFile(file, user.id)
    return Response.json(result)
  } catch (error) {
    if (error instanceof Error && error.message.includes("nicht erlaubt")) {
      return new Response(error.message, { status: 400 })
    }
    if (error instanceof Error && error.message.includes("zu gross")) {
      return new Response(error.message, { status: 400 })
    }
    if (error instanceof Error && error.message.includes("ungueltige Zeichen")) {
      return new Response(error.message, { status: 400 })
    }
    if (error instanceof Error && error.message.includes("leer")) {
      return new Response(error.message, { status: 400 })
    }
    console.error("Upload error:", error)
    return new Response("Upload fehlgeschlagen", { status: 500 })
  }
}
