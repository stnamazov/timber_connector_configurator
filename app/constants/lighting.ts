import { pillarCentersAlongSpan, topBeamCenterY } from './canopy'
import type { SignboardTextureOptions } from '../utils/applySignboardUnlitTexture'

/** Расположение гирлянд и спец-освещения под крышей беседки. */
export enum GarlandLayout {
  Cross = 'cross',
  Perimeter = 'perimeter',
  None = 'none',
  Ozon = 'ozon',
  Wildberries = 'wildberries',
  /** Intro: обе маркетплейс-вывески одновременно. */
  Marketplaces = 'marketplaces',
}

/** Варианты, доступные пользователю во вкладке «Освещение». */
export const SELECTABLE_GARLAND_LAYOUTS = [
  GarlandLayout.Cross,
  GarlandLayout.Perimeter,
  GarlandLayout.None,
  GarlandLayout.Ozon,
  GarlandLayout.Wildberries,
] as const

export const GARLAND_LAYOUT_LABELS: Record<GarlandLayout, string> = {
  [GarlandLayout.Cross]: 'Крест накрест',
  [GarlandLayout.Perimeter]: 'По периметру',
  [GarlandLayout.None]: 'Без гирлянд',
  [GarlandLayout.Ozon]: 'Озон',
  [GarlandLayout.Wildberries]: 'ВБ',
  [GarlandLayout.Marketplaces]: 'Маркетплейсы',
}

export const MARKETPLACE_LIGHTING_VARIANTS = ['ozon', 'wildberries'] as const satisfies readonly MarketplaceLightingVariant[]

export interface MarketplaceSignPlacement {
  variant: MarketplaceLightingVariant
  position: [number, number, number]
}

export function isMarketplaceGarlandLayout(layout: GarlandLayout): boolean {
  return layout === GarlandLayout.Ozon
    || layout === GarlandLayout.Wildberries
    || layout === GarlandLayout.Marketplaces
}

export type MarketplaceLightingVariant = 'ozon' | 'wildberries'

export interface MarketplaceLightingPreset {
  variant: MarketplaceLightingVariant
  lightColor: string
  lightIntensity: number
  lightDistance: number
  /** Смещение PointLight от точки крепления вывески (локальные X/Y/Z, м). */
  lightOffset?: [number, number, number]
  /** GLB/GLTF в public/. Если нет — показывается куб-заглушка. */
  modelPath?: string
  /** Текстура для mesh вывески (без реакции на свет). */
  signboardTexturePath?: string
  /** Имя mesh в GLB для signboardTexturePath. */
  signboardMeshName?: string
  /** UV-текстура: contain (Ozon) или stretch (WB). */
  signboardTextureOptions?: SignboardTextureOptions
  /** Заглушка модели, пока нет modelPath. */
  placeholderColor: string
}

export const MARKETPLACE_LIGHTING_PRESETS: Record<MarketplaceLightingVariant, MarketplaceLightingPreset> = {
  ozon: {
    variant: 'ozon',
    lightColor: '#0078ff',
    lightIntensity: 14,
    lightDistance: 7,
    lightOffset: [0.5, 0, 0],
    modelPath: '/assets/models/signboard.glb',
    signboardTexturePath: '/assets/textures/ozon.webp',
    signboardMeshName: 'Signboard_Image',
    placeholderColor: '#0078ff',
  },
  wildberries: {
    variant: 'wildberries',
    lightColor: '#cb11ab',
    lightIntensity: 14,
    lightDistance: 7,
    lightOffset: [0, 0.06, 0],
    modelPath: '/assets/models/signboard_v2.glb',
    signboardTexturePath: '/assets/textures/wb.webp',
    signboardMeshName: 'Signboard_Image',
    signboardTextureOptions: { fit: 'stretch' },
    placeholderColor: '#cb11ab',
  },
}

export function marketplaceVariantFromLayout(
  layout: GarlandLayout,
): MarketplaceLightingVariant | null {
  if (layout === GarlandLayout.Ozon)
    return 'ozon'
  if (layout === GarlandLayout.Wildberries)
    return 'wildberries'
  return null
}

/** Высота крепления маркетплейс-вывески (центр бруса), м. */
export const MARKETPLACE_SIGN_HEIGHT_M = 2

/** Точка крепления вывески Ozon на вертикальном столбе (structure group). */
export function computeOzonSignPosition(
  width: number,
  depth: number,
  pillarSize: number,
  height = MARKETPLACE_SIGN_HEIGHT_M,
): [number, number, number] {
  const xOffset = width / 2 - pillarSize / 2
  const half = pillarSize / 2
  const zCenters = pillarCentersAlongSpan(depth - pillarSize)
  const zBack = zCenters[zCenters.length - 1]!
  return [xOffset - half, height, zBack]
}

/**
 * Точка крепления вывески WB: центр заднего горизонтального бруса,
 * смещение вверх на половину сечения.
 */
export function computeWildberriesSignPosition(
  width: number,
  depth: number,
  pillarHeight: number,
  pillarSize: number,
): [number, number, number] {
  const zCenters = pillarCentersAlongSpan(depth - pillarSize)
  const zBack = zCenters[zCenters.length - 1]!
  const half = pillarSize / 2
  const y = topBeamCenterY(pillarHeight, pillarSize) + half
  return [0, y, zBack]
}

export function computeMarketplaceSignPosition(
  layout: GarlandLayout,
  width: number,
  depth: number,
  pillarHeight: number,
  pillarSize: number,
): [number, number, number] | null {
  if (layout === GarlandLayout.Ozon)
    return computeOzonSignPosition(width, depth, pillarSize)
  if (layout === GarlandLayout.Wildberries)
    return computeWildberriesSignPosition(width, depth, pillarHeight, pillarSize)
  return null
}

export function computeMarketplaceSignPlacements(
  layout: GarlandLayout,
  width: number,
  depth: number,
  pillarHeight: number,
  pillarSize: number,
): MarketplaceSignPlacement[] {
  if (layout === GarlandLayout.Marketplaces) {
    return MARKETPLACE_LIGHTING_VARIANTS.map(variant => ({
      variant,
      position: variant === 'ozon'
        ? computeOzonSignPosition(width, depth, pillarSize)
        : computeWildberriesSignPosition(width, depth, pillarHeight, pillarSize),
    }))
  }

  const variant = marketplaceVariantFromLayout(layout)
  const position = computeMarketplaceSignPosition(layout, width, depth, pillarHeight, pillarSize)
  if (!variant || !position)
    return []

  return [{ variant, position }]
}
