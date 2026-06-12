import { MIN_CANOPY_SIZE, type CanopyDimensions } from '../constants/canopyConfig'

export const MAX_CANOPY_SIZE = 6

/** Парсит ввод; `null` — поле пустое или невалидное (модель не трогаем). */
export function normalizeCanopyDimension(raw: unknown): number | null {
  if (raw === '' || raw === null || raw === undefined)
    return null

  const value = typeof raw === 'number' ? raw : Number.parseFloat(String(raw))
  if (!Number.isFinite(value))
    return null

  return Math.min(MAX_CANOPY_SIZE, Math.max(MIN_CANOPY_SIZE, value))
}

/** Гарантированное число для 3D и подписей. */
export function coerceCanopyDimension(raw: unknown, fallback: number): number {
  return normalizeCanopyDimension(raw) ?? fallback
}

export function coerceCanopyDimensions(
  dimensions: CanopyDimensions,
  fallback: CanopyDimensions,
): CanopyDimensions {
  return {
    width: coerceCanopyDimension(dimensions.width, fallback.width),
    height: coerceCanopyDimension(dimensions.height, fallback.height),
    depth: coerceCanopyDimension(dimensions.depth, fallback.depth),
  }
}

export function formatCanopyDimension(value: number): string {
  return Number.isFinite(value) ? String(value) : String(MIN_CANOPY_SIZE)
}
