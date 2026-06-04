import { ConstructionType } from './canopy'
import type { CanopyConfig } from './canopyConfig'
import { DEFAULT_CANOPY_CONFIG } from './canopyConfig'
import { FurnitureLayout } from './furniture'
import { GarlandLayout } from './lighting'

/** Интервал смены строки заголовка на главном экране (мс). */
export const INTRO_SHOWCASE_INTERVAL_MS = 3000

/**
 * Вариант ротации на intro-экране.
 * `applyScene` — точка расширения: здесь меняем конфиг и в будущем — пресеты 3D.
 */
export interface IntroShowcaseVariant {
  id: string
  headline: string
  /** Идентификатор пресета сцены (для будущих отдельных моделей / анимаций). */
  scenePresetId: string
  applyScene: (config: CanopyConfig) => void
}

export function restoreIntroShowcaseConfig(config: CanopyConfig) {
  Object.assign(config, structuredClone(DEFAULT_CANOPY_CONFIG))
}

export const INTRO_SHOWCASE_VARIANTS: IntroShowcaseVariant[] = [
  {
    id: 'canopy',
    headline: 'для беседки или перголы',
    scenePresetId: 'canopy',
    applyScene(config) {
      config.constructionType = ConstructionType.Canopy
      config.isNight = true
      config.furnitureLayout = FurnitureLayout.None
    },
  },
  {
    id: 'pergola',
    headline: 'для детской площадки',
    scenePresetId: 'pergola',
    applyScene(config) {
      // TODO: ConstructionType.Pergola — отдельная 3D-модель
      config.constructionType = ConstructionType.Canopy
      config.isNight = true
      config.furnitureLayout = FurnitureLayout.Swing
    },
  },
  {
    id: 'marketplaces',
    headline: 'на маркетплейсах',
    scenePresetId: 'marketplace',
    applyScene(config) {
      config.isNight = true
      config.garlandLayout = GarlandLayout.Marketplaces
      config.furnitureLayout = FurnitureLayout.Test
    },
  },
  {
    id: 'day-night',
    headline: 'днем и ночью',
    scenePresetId: 'day-night',
    applyScene(config) {
      config.isNight = false
      config.furnitureLayout = FurnitureLayout.Test
    },
  },
]
