import { reactive, toRef, watch } from 'vue'
import {
  DEFAULT_CANOPY_CONFIG,
  MIN_CANOPY_SIZE,
  type CanopyConfig,
  type CanopyDimensions,
} from '../constants/canopyConfig'
import { coerceCanopyDimensions } from '../utils/canopyDimensions'

function clampDimensions(dimensions: CanopyDimensions) {
  const clamped = coerceCanopyDimensions(dimensions, DEFAULT_CANOPY_CONFIG.dimensions)
  dimensions.width = clamped.width
  dimensions.height = clamped.height
  dimensions.depth = clamped.depth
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
    dimensions: toRef(config, 'dimensions'),
    baseType: toRef(config, 'baseType'),
    crossSection: toRef(config, 'crossSection'),
    constructionType: toRef(config, 'constructionType'),
    isNight: toRef(config, 'isNight'),
    timberColor: toRef(config, 'timberColor'),
    garlandLayout: toRef(config, 'garlandLayout'),
    furnitureLayouts: toRef(config, 'furnitureLayouts'),
    MIN_SIZE: MIN_CANOPY_SIZE,
  }
}
