import { BaseType, ConstructionType, CrossSection, TIMBER_COLOR } from './canopy'
import { FurnitureLayout, GarlandLayout } from './layouts'

/** Размеры конструкции (м). */
export interface CanopyDimensions {
  width: number
  height: number
  depth: number
}

/**
 * Основные пользовательские настройки беседки.
 * 3D-сцена и UI читают только этот объект.
 */
export interface CanopyConfig {
  dimensions: CanopyDimensions
  baseType: BaseType
  crossSection: CrossSection
  constructionType: ConstructionType
  timberColor: string
  isNight: boolean
  garlandLayout: GarlandLayout
  /** Активные варианты мебели (без `None`). */
  furnitureLayouts: FurnitureLayout[]
}

export const DEFAULT_CANOPY_CONFIG: CanopyConfig = {
  dimensions: {
    width: 2.5,
    height: 2.5,
    depth: 2.5,
  },
  baseType: BaseType.Slab,
  crossSection: CrossSection.Square100,
  constructionType: ConstructionType.Canopy,
  timberColor: TIMBER_COLOR,
  isNight: true,
  garlandLayout: GarlandLayout.Perimeter,
  furnitureLayouts: [],
}

export const MIN_CANOPY_SIZE = 0.1

/** Сбрасывает конфиг к дефолту, сохраняя ссылки на вложенные объекты (dimensions). */
export function restoreCanopyConfig(
  config: CanopyConfig,
  defaults: CanopyConfig = structuredClone(DEFAULT_CANOPY_CONFIG),
): void {
  Object.assign(config.dimensions, defaults.dimensions)
  config.baseType = defaults.baseType
  config.crossSection = defaults.crossSection
  config.constructionType = defaults.constructionType
  config.timberColor = defaults.timberColor
  config.isNight = defaults.isNight
  config.garlandLayout = defaults.garlandLayout
  config.furnitureLayouts = [...defaults.furnitureLayouts]
}
