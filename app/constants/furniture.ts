import { topBeamCenterY } from './canopy'
import { FURNITURE_CATALOG, FURNITURE_LAYOUT_LABELS } from './catalog'
import { FurnitureLayout } from './layouts'

export { FurnitureLayout } from './layouts'
export { FURNITURE_LAYOUT_LABELS }

/** К чему крепится комплектация внутри structure group. */
export enum FurnitureAttachment {
  /** Нижняя часть стоит на полу / основании. */
  Floor = 'floor',
  /** Верхняя часть прижата к верхним брусьям (минус сечение бруса). */
  Ceiling = 'ceiling',
}

export interface FurnitureLayoutMeta {
  label: string
  attachment: FurnitureAttachment
  unitPrice?: number
  image?: string
  ozonUrl?: string
  wildberriesUrl?: string
}

export const FURNITURE_LAYOUTS = [
  FurnitureLayout.None,
  FurnitureLayout.Test,
  FurnitureLayout.Swing,
  FurnitureLayout.GardenSet1,
] as const

/** Варианты, доступные пользователю во вкладке «Мебель». */
export const SELECTABLE_FURNITURE_LAYOUTS = [
  FurnitureLayout.None,
  FurnitureLayout.Swing,
  FurnitureLayout.GardenSet1,
] as const

/** Цвет картонных коробок (intro / тестовая мебель). */
export const CARDBOARD_BOX_COLOR = '#c9a66b'

/** Цвет тестового куба комплекта садовой мебели. */
export const GARDEN_SET_CUBE_COLOR = '#8b7355'

export const FURNITURE_LAYOUT_META: Record<FurnitureLayout, FurnitureLayoutMeta> = {
  [FurnitureLayout.None]: {
    label: FURNITURE_CATALOG[FurnitureLayout.None].label,
    attachment: FurnitureAttachment.Floor,
    image: FURNITURE_CATALOG[FurnitureLayout.None].image,
  },
  [FurnitureLayout.Test]: {
    label: FURNITURE_CATALOG[FurnitureLayout.Test].label,
    attachment: FurnitureAttachment.Floor,
    unitPrice: FURNITURE_CATALOG[FurnitureLayout.Test].unitPrice,
    image: FURNITURE_CATALOG[FurnitureLayout.Test].image,
  },
  [FurnitureLayout.Swing]: {
    label: FURNITURE_CATALOG[FurnitureLayout.Swing].label,
    attachment: FurnitureAttachment.Ceiling,
    unitPrice: FURNITURE_CATALOG[FurnitureLayout.Swing].unitPrice,
    image: FURNITURE_CATALOG[FurnitureLayout.Swing].image,
    ozonUrl: FURNITURE_CATALOG[FurnitureLayout.Swing].links?.ozon,
    wildberriesUrl: FURNITURE_CATALOG[FurnitureLayout.Swing].links?.wildberries,
  },
  [FurnitureLayout.GardenSet1]: {
    label: FURNITURE_CATALOG[FurnitureLayout.GardenSet1].label,
    attachment: FurnitureAttachment.Floor,
    unitPrice: FURNITURE_CATALOG[FurnitureLayout.GardenSet1].unitPrice,
    image: FURNITURE_CATALOG[FurnitureLayout.GardenSet1].image,
    ozonUrl: FURNITURE_CATALOG[FurnitureLayout.GardenSet1].links?.ozon,
    wildberriesUrl: FURNITURE_CATALOG[FurnitureLayout.GardenSet1].links?.wildberries,
  },
}

export function isPlaceableFurnitureLayout(
  layout: FurnitureLayout,
): layout is Exclude<FurnitureLayout, FurnitureLayout.None> {
  return layout !== FurnitureLayout.None
}

export function isFurnitureLayoutSelected(
  layouts: readonly FurnitureLayout[],
  layout: FurnitureLayout,
): boolean {
  return layouts.includes(layout)
}

export function toggleFurnitureLayout(
  layouts: readonly FurnitureLayout[],
  layout: FurnitureLayout,
): FurnitureLayout[] {
  if (layout === FurnitureLayout.None)
    return []

  if (isFurnitureLayoutSelected(layouts, layout))
    return layouts.filter(item => item !== layout)

  return [...layouts, layout]
}

export const SWING_MODEL_PATH = '/assets/models/swing.glb'

export const SWING_BONE_TOP_NAME = 'Bone_Top'
export const SWING_BONE_BOTTOM_NAME = 'Bone_Bottom'

/** Расстояние Bone_Top → Bone_Bottom в bind-позе swing.glb (м). */
export const SWING_REST_CHAIN_LENGTH = 0.6229277849197388

/** Высота Bone_Bottom над полом (м). */
export const SWING_BOTTOM_CLEARANCE = 0.5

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

/** X центра боковой горизонтальной перекладины (бруса по глубине) — левый край по ширине. */
export function computeSwingAnchorX(width: number, pillarSize: number): number {
  return -(width / 2 - pillarSize / 2)
}

/** Y верхней точки крепления качелей (ниже общей ceiling-точки на полсечения бруса). */
export function computeSwingAnchorY(anchors: FurnitureAnchors, pillarSize: number): number {
  return anchors.ceiling - pillarSize / 2
}
