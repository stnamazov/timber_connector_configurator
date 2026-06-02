import { reactive, ref, watch } from 'vue'
import { BaseType, CrossSection, TIMBER_COLOR } from '../constants/canopy'
import { Location } from '../constants/locations'

export interface PrimitiveDimensions {
  width: number
  height: number
  depth: number
}

const DEFAULT_DIMENSIONS: PrimitiveDimensions = {
  width: 2,
  height: 2,
  depth: 2.5,
}

const MIN_SIZE = 0.1

export function usePrimitiveDimensions() {
  const dimensions = reactive<PrimitiveDimensions>({ ...DEFAULT_DIMENSIONS })
  const baseType = ref<BaseType>(BaseType.Slab)
  const crossSection = ref<CrossSection>(CrossSection.Square100)
  const location = ref<Location>(Location.Dacha)
  const isNight = ref(false)
  const timberColor = ref<string>(TIMBER_COLOR)

  function clampSize(value: number): number {
    return Math.max(MIN_SIZE, Number.isFinite(value) ? value : MIN_SIZE)
  }

  watch(
    dimensions,
    () => {
      dimensions.width = clampSize(dimensions.width)
      dimensions.height = clampSize(dimensions.height)
      dimensions.depth = clampSize(dimensions.depth)
    },
    { deep: true },
  )

  return { dimensions, baseType, crossSection, location, isNight, timberColor, MIN_SIZE }
}
