import { topBeamCenterY } from './canopy'

/** К чему крепится комплектация внутри structure group. */
export enum FurnitureAttachment {
  /** Нижняя часть стоит на полу / основании. */
  Floor = 'floor',
  /** Верхняя часть прижата к верхним брусьям (минус сечение бруса). */
  Ceiling = 'ceiling',
}

/** Комплектация мебели и доп. элементов внутри беседки. */
export enum FurnitureLayout {
  None = 'none',
  Test = 'test',
  Swing = 'swing',
}

export interface FurnitureLayoutMeta {
  label: string
  attachment: FurnitureAttachment
}

export const FURNITURE_LAYOUTS = [
  FurnitureLayout.None,
  FurnitureLayout.Test,
  FurnitureLayout.Swing,
] as const

export const FURNITURE_LAYOUT_META: Record<FurnitureLayout, FurnitureLayoutMeta> = {
  [FurnitureLayout.None]: { label: 'Нет', attachment: FurnitureAttachment.Floor },
  [FurnitureLayout.Test]: { label: 'Тест', attachment: FurnitureAttachment.Floor },
  [FurnitureLayout.Swing]: { label: 'Качели', attachment: FurnitureAttachment.Ceiling },
}

export const FURNITURE_LAYOUT_LABELS = Object.fromEntries(
  FURNITURE_LAYOUTS.map(layout => [layout, FURNITURE_LAYOUT_META[layout].label]),
) as Record<FurnitureLayout, string>

export interface FurnitureAnchors {
  floor: number
  ceiling: number
}

/** Y-координаты точек крепления в локальной системе structure group. */
export function computeFurnitureAnchors(
  height: number,
  pillarSize: number,
  floorSurfaceY = 0,
): FurnitureAnchors {
  return {
    floor: floorSurfaceY,
    ceiling: topBeamCenterY(height, pillarSize) - pillarSize,
  }
}

export function furnitureAnchorY(
  layout: FurnitureLayout,
  anchors: FurnitureAnchors,
): number | null {
  if (layout === FurnitureLayout.None)
    return null

  const { attachment } = FURNITURE_LAYOUT_META[layout]
  return attachment === FurnitureAttachment.Floor ? anchors.floor : anchors.ceiling
}
