import { reactive, toRef, watch } from 'vue'
import {
  DEFAULT_CANOPY_CONFIG,
  MIN_CANOPY_SIZE,
  type CanopyConfig,
  type CanopyDimensions,
} from '../constants/canopyConfig'

function clampSize(value: number): number {
  return Math.max(MIN_CANOPY_SIZE, Number.isFinite(value) ? value : MIN_CANOPY_SIZE)
}

function clampDimensions(dimensions: CanopyDimensions) {
  dimensions.width = clampSize(dimensions.width)
  dimensions.height = clampSize(dimensions.height)
  dimensions.depth = clampSize(dimensions.depth)
}

const config = reactive<CanopyConfig>(structuredClone(DEFAULT_CANOPY_CONFIG))

watch(
  () => config.dimensions,
  () => clampDimensions(config.dimensions),
  { deep: true, immediate: true },
)

/** Единый реактивный конфиг беседки — источник правды для UI и 3D. */
export function useCanopyConfig() {
  return {
    config,
    dimensions: config.dimensions,
    baseType: toRef(config, 'baseType'),
    crossSection: toRef(config, 'crossSection'),
    constructionType: toRef(config, 'constructionType'),
    isNight: toRef(config, 'isNight'),
    timberColor: toRef(config, 'timberColor'),
    garlandLayout: toRef(config, 'garlandLayout'),
    furnitureLayout: toRef(config, 'furnitureLayout'),
    MIN_SIZE: MIN_CANOPY_SIZE,
  }
}
