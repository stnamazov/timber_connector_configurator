import { computed, onScopeDispose, ref, watch, type ComputedRef } from 'vue'
import type { CanopyConfig } from '../constants/canopyConfig'
import {
  INTRO_SHOWCASE_INTERVAL_MS,
  INTRO_SHOWCASE_VARIANTS,
  restoreIntroShowcaseConfig,
  type IntroShowcaseVariant,
} from '../constants/introShowcase'

export interface UseIntroShowcaseReturn {
  currentVariant: ComputedRef<IntroShowcaseVariant>
}

/**
 * Ротация заголовка на intro и синхронная подготовка сцены.
 * При деактивации конфиг возвращается к дефолту.
 */
export function useIntroShowcase(
  config: CanopyConfig,
  isActive: () => boolean,
): UseIntroShowcaseReturn {
  const index = ref(0)
  let timer: ReturnType<typeof setInterval> | null = null

  const currentVariant = computed(() => INTRO_SHOWCASE_VARIANTS[index.value]!)

  function applyVariant(variant: IntroShowcaseVariant) {
    restoreIntroShowcaseConfig(config)
    variant.applyScene(config)
  }

  function advance() {
    index.value = (index.value + 1) % INTRO_SHOWCASE_VARIANTS.length
    applyVariant(currentVariant.value)
  }

  function start() {
    stop()
    index.value = 0
    applyVariant(currentVariant.value)
    timer = setInterval(advance, INTRO_SHOWCASE_INTERVAL_MS)
  }

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    restoreIntroShowcaseConfig(config)
  }

  watch(isActive, (active) => {
    if (active)
      start()
    else
      stop()
  }, { immediate: true })

  onScopeDispose(stop)

  return { currentVariant }
}
