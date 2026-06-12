<script setup lang="ts">
import { OrbitControls } from '@tresjs/cientos'
import { TresCanvas } from '@tresjs/core'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useAppLoading } from './composables/useAppLoading'
import { useCanopyConfig } from './composables/useCanopyConfig'
import { useIntroShowcase } from './composables/useIntroShowcase'
import {
  INTRO_ORBIT_DISTANCE,
  ORBIT_POLAR_ANGLE,
  ORBIT_TARGET,
} from './constants/camera'
import type { AppMode, FoundationTab } from './constants/modes'
import { lightingModeCameraView, MODE_CAMERA } from './constants/modes'
import {
  applyQuizOption,
  getQuizSelectionId,
  ONBOARDING_QUIZ_STEPS,
  QUIZ_IMAGE_URLS,
  resolveQuizStepCamera,
  type QuizStepOption,
} from './constants/onboardingQuiz'
import {
  animateOrbitView,
  attachOrbitAnimationCancel,
  cancelOrbitAnimation,
  getOrbitDistance,
  setOrbitDistance,
  tickOrbitAnimation,
} from './utils/animateOrbitCamera'

type AppPhase = 'intro' | 'quiz' | 'editing'

const { config, dimensions, baseType, crossSection, constructionType, isNight, timberColor, garlandLayout, furnitureLayouts } = useCanopyConfig()
const { percent, isLoading, registerTasks, completeTasks } = useAppLoading()

const appPhase = ref<AppPhase>('intro')
const quizStepIndex = ref(0)
const isEditing = computed(() => appPhase.value === 'editing')
const isIntroVisible = computed(() => !isLoading.value && appPhase.value === 'intro')
const isQuizVisible = computed(() => !isLoading.value && appPhase.value === 'quiz')
/** Верхняя панель (день/ночь, цена) — в квизе и редакторе. */
const showTopBar = computed(() => isQuizVisible.value || isEditing.value)
const { currentVariant: currentIntroVariant } = useIntroShowcase(config, () => isIntroVisible.value)
const isIntroHeadlineDark = computed(() => currentIntroVariant.value.id === 'day-night')
const isAutoRotating = computed(() => isIntroVisible.value)
const sceneMode = computed<AppMode>(() => {
  if (!isEditing.value)
    return 'overview'
  return activeMode.value === 'lighting' || activeMode.value === 'furniture'
    ? 'overview'
    : activeMode.value
})
const currentQuizStep = computed(() => ONBOARDING_QUIZ_STEPS[quizStepIndex.value])
const currentQuizSelectionId = computed(() => {
  const step = currentQuizStep.value
  return step ? getQuizSelectionId(step, config) : null
})
const activeMode = ref<AppMode>('overview')
const activeTab = ref<FoundationTab>('dimensions')
const showInfoModal = ref(false)

const activeOrbitCamera = computed(() =>
  isEditing.value ? MODE_CAMERA[activeMode.value] : MODE_CAMERA.overview,
)
const orbitInteractive = computed(() =>
  showTopBar.value && activeOrbitCamera.value.enableRotate,
)
const orbitZoomEnabled = computed(() =>
  showTopBar.value && activeOrbitCamera.value.enableZoom,
)

const orbitDistanceLimits = computed(() => {
  if (isIntroVisible.value) {
    return {
      min: INTRO_ORBIT_DISTANCE,
      max: INTRO_ORBIT_DISTANCE,
    }
  }

  return {
    min: activeOrbitCamera.value.minDistance,
    max: activeOrbitCamera.value.maxDistance,
  }
})

const showZoomSlider = computed(() => {
  if (!orbitZoomEnabled.value)
    return false

  const { min, max } = orbitDistanceLimits.value
  return max - min > 1e-3
})

const orbitDistance = ref(0)
const isZoomSliderDragging = ref(false)

const orbitPolarAngle = computed(() =>
  isEditing.value ? activeOrbitCamera.value.polar : ORBIT_POLAR_ANGLE,
)

const modeToolbarRef = ref<HTMLElement>()

const orbitRef = ref<{ instance?: any } | null>(null)

function openInfoModal() {
  if (!showTopBar.value)
    return
  showInfoModal.value = true
}

function closeInfoModal() {
  showInfoModal.value = false
}

onMounted(() => {
  registerTasks(2)
  document.fonts.ready.then(() => completeTasks(1)).catch(() => completeTasks(1))
})

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image()
    image.src = src
    if (image.complete) {
      resolve()
      return
    }
    image.onload = () => resolve()
    image.onerror = () => resolve()
  })
}

function preloadImages(urls: string[]) {
  return Promise.all(urls.map(preloadImage))
}

function onCanvasReady() {
  completeTasks(1)
  nextTick(() => {
    const controls = getOrbitControls()
    if (controls) {
      attachOrbitAnimationCancel(controls)
      orbitDistance.value = getOrbitDistance(controls)
    }
    if (isIntroVisible.value)
      applyIntroCamera()
  })
}

function getOrbitControls() {
  const inst = orbitRef.value?.instance
  if (!inst)
    return null
  // Exposed shallowRef may be auto-unwrapped on the parent side.
  return inst?.value ?? inst
}

function applyOrbitView(options: {
  target: [number, number, number]
  position?: [number, number, number]
  distance?: number
  azimuth?: number
  polar?: number
  duration?: number
}) {
  const controls = getOrbitControls()
  if (!controls)
    return false

  return animateOrbitView(controls, options)
}

function applyModeCamera(mode: AppMode) {
  const settings = MODE_CAMERA[mode]
  const view = mode === 'lighting'
    ? lightingModeCameraView(config.dimensions.height)
    : {
        target: [...settings.target] as [number, number, number],
        position: [...settings.position] as [number, number, number],
        azimuth: settings.azimuth,
        polar: settings.polar,
      }

  return applyOrbitView(view)
}

function applyQuizCamera(stepIndex: number) {
  const { target, distance } = resolveQuizStepCamera(stepIndex, config)
  applyOrbitView({ target, distance })
}

function applyIntroCamera() {
  applyOrbitView({
    target: [...ORBIT_TARGET],
    distance: INTRO_ORBIT_DISTANCE,
    duration: 0,
  })
}

function stopAutoRotate() {
  const controls = getOrbitControls()
  if (controls)
    controls.autoRotate = false
}

function enterEditor(options: { preserveDayNight?: boolean } = {}) {
  appPhase.value = 'editing'
  activeMode.value = 'overview'
  nextTick(() => {
    if (!options.preserveDayNight)
      isNight.value = false
    stopAutoRotate()
    applyModeCamera('overview')
  })
}

function beginQuiz() {
  appPhase.value = 'quiz'
  quizStepIndex.value = 0
  preloadImages(QUIZ_IMAGE_URLS)
  nextTick(() => {
    isNight.value = false
    stopAutoRotate()
    applyQuizCamera(0)
  })
}

function onQuizSelect(option: QuizStepOption) {
  const step = currentQuizStep.value
  if (!step)
    return
  applyQuizOption(config, step, option)
  nextTick(() => applyQuizCamera(quizStepIndex.value))
}

function onQuizNext() {
  if (!currentQuizSelectionId.value)
    return

  const nextStep = quizStepIndex.value + 1
  if (nextStep < ONBOARDING_QUIZ_STEPS.length) {
    quizStepIndex.value = nextStep
    return
  }

  finishQuiz()
}

function onQuizBack() {
  if (quizStepIndex.value > 0)
    quizStepIndex.value -= 1
}

function finishQuiz() {
  enterEditor({ preserveDayNight: true })
}

watch(activeMode, (mode) => {
  if (!isEditing.value)
    return
  nextTick(() => applyModeCamera(mode))
})

watch(
  () => config.dimensions.height,
  () => {
    if (!isEditing.value || activeMode.value !== 'lighting')
      return
    nextTick(() => applyModeCamera('lighting'))
  },
)

watch(
  [
    quizStepIndex,
    () => config.dimensions.width,
    () => config.dimensions.depth,
    () => config.dimensions.height,
    () => config.baseType,
    () => config.crossSection,
    appPhase,
  ],
  () => {
    if (appPhase.value !== 'quiz')
      return
    nextTick(() => applyQuizCamera(quizStepIndex.value))
  },
)

watch(isIntroVisible, (visible) => {
  if (visible)
    nextTick(() => applyIntroCamera())
})

function onCanvasLoop() {
  const controls = getOrbitControls()
  if (!controls)
    return

  const isAnimating = tickOrbitAnimation(controls)

  if (!isZoomSliderDragging.value && showZoomSlider.value) {
    const nextDistance = getOrbitDistance(controls)
    if (Math.abs(nextDistance - orbitDistance.value) > 0.005)
      orbitDistance.value = nextDistance
  }

  // OrbitControls autoRotate advances during update().
  if (!isAnimating && isAutoRotating.value && typeof controls.update === 'function')
    controls.update()
}

function applyZoomDistance(distance: number) {
  const controls = getOrbitControls()
  if (!controls)
    return

  const { min, max } = orbitDistanceLimits.value
  const clamped = Math.min(max, Math.max(min, distance))
  setOrbitDistance(controls, clamped)
  orbitDistance.value = getOrbitDistance(controls)
}

function onZoomSliderInteractionStart() {
  isZoomSliderDragging.value = true
  cancelOrbitAnimation()
}

function onZoomSliderInteractionEnd() {
  isZoomSliderDragging.value = false
}

watch(orbitDistance, (distance) => {
  if (isZoomSliderDragging.value)
    applyZoomDistance(distance)
})

watch(showZoomSlider, (visible) => {
  if (!visible)
    return
  nextTick(() => {
    const controls = getOrbitControls()
    if (controls)
      orbitDistance.value = getOrbitDistance(controls)
  })
})
</script>

<template>
  <div
    class="page-shell"
    :class="isNight ? 'page-shell-night' : 'page-shell-day'"
  >
    <TresCanvas
      :alpha="true"
      :clear-alpha="0"
      render-mode="always"
      @ready="onCanvasReady"
      @loop="onCanvasLoop"
      window-size
      class="scene-canvas"
    >
      <Scene
        :dimensions="dimensions"
        :base-type="baseType"
        :cross-section="crossSection"
        :is-night="isNight"
        :timber-color="timberColor"
        :garland-layout="garlandLayout"
        :furniture-layouts="furnitureLayouts"
        :scene-mode="sceneMode"
      />
      <OrbitControls
        ref="orbitRef"
        make-default
        :enable-rotate="orbitInteractive"
        :enable-zoom="orbitZoomEnabled"
        :enable-damping="true"
        :damping-factor="0.08"
        :auto-rotate="isAutoRotating"
        :auto-rotate-speed="0.6"
        :min-polar-angle="orbitPolarAngle"
        :max-polar-angle="orbitPolarAngle"
        :min-distance="orbitDistanceLimits.min"
        :max-distance="orbitDistanceLimits.max"
        :enable-pan="false"
      />
    </TresCanvas>

    <div class="ui-root">
      <div
        v-if="isLoading"
        class="ui-overlay z-[60] flex items-center justify-center bg-white p-6 text-slate-900"
      >
        <p class="text-4xl font-semibold tabular-nums">{{ percent }}%</p>
      </div>

      <header
        v-if="showTopBar"
        class="ui-topbar pointer-events-auto shrink-0"
      >
        <DayNightToggle v-model:is-night="isNight" />
        <PriceTag
          :dimensions="dimensions"
          :base-type="baseType"
          :cross-section="crossSection"
          :garland-layout="garlandLayout"
          :furniture-layouts="furnitureLayouts"
          :active="showInfoModal"
          @toggle="openInfoModal"
        />
      </header>

      <CameraZoomSlider
        v-if="showZoomSlider"
        v-model:distance="orbitDistance"
        :min="orbitDistanceLimits.min"
        :max="orbitDistanceLimits.max"
        @interaction-start="onZoomSliderInteractionStart"
        @interaction-end="onZoomSliderInteractionEnd"
      />

      <section
        v-if="isIntroVisible"
        class="ui-intro-main pointer-events-none min-h-0 flex-1 overflow-hidden mt-24 lg:mt-48"
      >
        <h1
          class="ui-intro-title m-0 w-full text-center font-bold uppercase transition-colors duration-500"
          :class="isIntroHeadlineDark ? 'text-slate-900' : 'text-white'"
        >
          <span class="block text-2xl lg:text-[clamp(1.25rem,4.5vw,2.5rem)] font-normal italic">Подбор комплекта коннекторов</span>
          <span class="intro-headline-line mt-2 block text-3xl lg:text-[clamp(1.5rem,6vw,4.5rem)] lg:mt-6">
            <Transition name="intro-headline" mode="out-in">
              <span
                :key="currentIntroVariant.id"
                class="block"
              >
                {{ currentIntroVariant.headline }}
              </span>
            </Transition>
          </span>
        </h1>
      </section>

      <footer class="ui-dock shrink-0">
        <div
          v-if="isIntroVisible"
          class="pointer-events-auto"
        >
          <div class="mx-auto w-full max-w-lg text-center p-4">
            <div class="rounded-3xl bg-white p-6 lg:mb-36">
              <p class="mb-4 text-sm sm:mb-6 sm:text-base">
                Спроектируйте беседку за 1 минуту и получите смету на коннекторы [BRAND], брус и декор с прямыми ссылками на покупку на Ozon/WB
              </p>
              <div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  class="rounded-full border border-slate-900 bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40 sm:px-8 sm:py-3.5 sm:text-base"
                  @click="beginQuiz"
                >
                  Собрать по шагам
                </button>
                <button
                  type="button"
                  class="rounded-full border border-slate-200 bg-white/90 px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm backdrop-blur-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40 sm:px-8 sm:py-3.5 sm:text-base"
                  @click="() => enterEditor()"
                >
                  Сразу в редактор
                </button>
              </div>
            </div>
          </div>
        </div>

        <OnboardingQuiz
          v-if="isQuizVisible"
          :step-index="quizStepIndex"
          :selected-option-id="currentQuizSelectionId"
          @select="onQuizSelect"
          @next="onQuizNext"
          @back="onQuizBack"
        />

        <div v-if="isEditing" ref="modeToolbarRef">
          <ModeToolbar
            v-model:active-mode="activeMode"
            v-model:active-tab="activeTab"
            v-model:dimensions="dimensions"
            v-model:base-type="baseType"
            v-model:cross-section="crossSection"
            v-model:construction-type="constructionType"
            v-model:timber-color="timberColor"
            v-model:garland-layout="garlandLayout"
            v-model:furniture-layouts="furnitureLayouts"
          />
        </div>
      </footer>

      <Transition name="modal">
        <div
          v-if="showTopBar && showInfoModal"
          class="ui-overlay pointer-events-auto z-[40] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Информация и расчет"
        >
          <div class="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
          <div
            class="ui-floating-panel relative z-[1] flex max-h-[min(100dvh-2rem,36rem)] w-[min(28rem,100%)] flex-col overflow-hidden"
            @click.stop
          >
            <div class="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 pb-2 pt-3">
              <h2 class="m-0 text-base font-semibold text-slate-900">Информация</h2>
              <button
                type="button"
                class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40"
                aria-label="Закрыть"
                title="Закрыть"
                @click="closeInfoModal"
              >
                ✕
              </button>
            </div>
            <InfoPanel
              :dimensions="dimensions"
              :base-type="baseType"
              :cross-section="crossSection"
              :garland-layout="garlandLayout"
              :furniture-layouts="furnitureLayouts"
            />
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.page-shell {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  max-width: 100vw;
  max-height: 100dvh;
  overflow: hidden;
  transition: background-color 0.75s ease;
}

.page-shell-day {
  background-color: #e3f1fa;
}

.page-shell-night {
  background-color: #191c1f;
}

.scene-canvas {
  position: absolute;
  inset: 0;
  z-index: 10;
}

.ui-root {
  position: absolute;
  inset: 0;
  z-index: 12;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  overflow: hidden;
  pointer-events: none;
}

.ui-overlay {
  position: absolute;
  inset: 0;
  max-width: 100%;
  max-height: 100%;
}

.ui-topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: max(1rem, env(safe-area-inset-top, 0px)) 1rem 0;
}

.ui-intro-main {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 0.5rem 1rem 0;
}

.ui-intro-title {
  max-width: 1080px;
}

.ui-dock {
  width: 100%;
  max-width: 100%;
  min-height: 0;
  max-height: min(75dvh, 100%);
  margin-top: auto;
  overflow: hidden;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 150ms ease-out;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.intro-headline-line {
  min-height: 1em;
}

.intro-headline-enter-active,
.intro-headline-leave-active {
  transition: opacity 0.45s ease, transform 0.45s ease;
}

.intro-headline-enter-from {
  opacity: 0;
  transform: translateY(0.2em);
}

.intro-headline-leave-to {
  opacity: 0;
  transform: translateY(-0.2em);
}
</style>
