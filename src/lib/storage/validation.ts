import {
  ALLOWED_MIME_TYPES,
  BLOCKED_EXTENSIONS,
  DEFAULT_MAX_SIZE,
  type UploadOptions,
} from "./types"

const SAFE_FILENAME_PATTERN = /^[a-zA-Z0-9._-]+$/

export interface ValidationResult {
  valid: boolean
  error?: string
}

export function validateFile(
  file: File,
  options?: UploadOptions
): ValidationResult {
  const maxSize = options?.maxSize ?? DEFAULT_MAX_SIZE
  const allowedTypes = options?.allowedTypes ?? [...ALLOWED_MIME_TYPES]

  // Size check
  if (file.size === 0) {
    return { valid: false, error: "Datei ist leer." }
  }
  if (file.size > maxSize) {
    const maxMB = Math.round(maxSize / 1024 / 1024)
    return { valid: false, error: `Datei zu gross. Maximum: ${maxMB}MB.` }
  }

  // MIME type check
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: "Dateityp nicht erlaubt." }
  }

  // Extension check
  const ext = file.name.split(".").pop()?.toLowerCase()
  if (ext && (BLOCKED_EXTENSIONS as readonly string[]).includes(ext)) {
    return { valid: false, error: "Dateityp nicht erlaubt." }
  }

  // Filename check
  if (!SAFE_FILENAME_PATTERN.test(file.name)) {
    return { valid: false, error: "Dateiname enthaelt ungueltige Zeichen." }
  }

  return { valid: true }
}

/**
 * Sanitize a filename to only safe characters.
 * Replaces unsafe characters with dashes.
 */
export function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}
