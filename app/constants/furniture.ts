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
  /** Цена комплекта (₽), если позиция участвует в смете. */
  unitPrice?: number
  /** Превью для списка покупки. */
  image?: string
  ozonUrl?: string
  wildberriesUrl?: string
}

export const FURNITURE_LAYOUTS = [
  FurnitureLayout.None,
  FurnitureLayout.Test,
  FurnitureLayout.Swing,
] as const

/** Варианты, доступные пользователю во вкладке «Мебель». */
export const SELECTABLE_FURNITURE_LAYOUTS = [
  FurnitureLayout.None,
  FurnitureLayout.Swing,
] as const

/** Цвет картонных коробок (intro / тестовая мебель). */
export const CARDBOARD_BOX_COLOR = '#c9a66b'

export const FURNITURE_LAYOUT_META: Record<FurnitureLayout, FurnitureLayoutMeta> = {
  [FurnitureLayout.None]: { label: 'Нет', attachment: FurnitureAttachment.Floor },
  [FurnitureLayout.Test]: {
    label: 'Тест',
    attachment: FurnitureAttachment.Floor,
    unitPrice: 3_500,
    image: '/assets/quiz/base-slab.svg',
  },
  [FurnitureLayout.Swing]: {
    label: 'Качели',
    attachment: FurnitureAttachment.Ceiling,
    unitPrice: 12_900,
    image: '/assets/quiz/base-perimeter.svg',
    ozonUrl: 'https://www.ozon.ru/search/?text=качели+садовые',
    wildberriesUrl: 'https://www.wildberries.ru/catalog/0/search.aspx?search=качели+садовые',
  },
}

export const FURNITURE_LAYOUT_LABELS = Object.fromEntries(
  FURNITURE_LAYOUTS.map(layout => [layout, FURNITURE_LAYOUT_META[layout].label]),
) as Record<FurnitureLayout, string>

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
