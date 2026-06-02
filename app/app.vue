<script setup lang="ts">
import { OrbitControls } from '@tresjs/cientos'
import { TresCanvas } from '@tresjs/core'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useAppLoading } from './composables/useAppLoading'
import { usePrimitiveDimensions } from './composables/usePrimitiveDimensions'
import {
  CAMERA_POSITION,
  DEFAULT_ORBIT_AZIMUTH,
  ORBIT_MAX_DISTANCE,
  ORBIT_MIN_DISTANCE,
  ORBIT_POLAR_ANGLE,
  ORBIT_TARGET,
} from './constants/camera'
import type { SceneElement, SceneElementClickPayload } from './types/scene-element'

type ToolbarPanel = 'params' | 'base' | 'timber' | 'options' | 'info'

const { dimensions, baseType, crossSection, location, isNight, timberColor } = usePrimitiveDimensions()
const { percent, isLoading, registerTasks, completeTasks } = useAppLoading()

const pageBackgroundColor = computed(() => (isNight.value ? '#191C1F' : '#E3F1FA'))
const hasStarted = ref(false)
const isStartScreenVisible = computed(() => !isLoading.value && !hasStarted.value)

const orbitRef = ref<{ instance?: any } | null>(null)
const pendingOrbitResetFrames = ref(0)

interface ElementMenuState {
  element: SceneElement
  x: number
  y: number
}

const elementMenu = ref<ElementMenuState | null>(null)
const activePanel = ref<ToolbarPanel | null>(null)
const panelRef = ref<HTMLElement>()
const toolbarRef = ref<HTMLElement>()
const topbarRef = ref<HTMLElement>()

function openElementMenu(payload: SceneElementClickPayload) {
  if (!hasStarted.value)
    return
  elementMenu.value = {
    element: payload.element,
    x: payload.clientX,
    y: payload.clientY,
  }
}

function closeElementMenu() {
  elementMenu.value = null
}

function togglePanel(panel: ToolbarPanel) {
  if (!hasStarted.value)
    return
  activePanel.value = activePanel.value === panel ? null : panel
}

function closePanel() {
  activePanel.value = null
}

function onDocumentMouseDown(event: MouseEvent) {
  if (activePanel.value === null)
    return
  const target = event.target as Node | null
  if (!target)
    return
  if (panelRef.value?.contains(target))
    return
  if (toolbarRef.value?.contains(target))
    return
  if (topbarRef.value?.contains(target))
    return
  closePanel()
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape' && activePanel.value !== null)
    closePanel()
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentMouseDown)
  document.addEventListener('keydown', onKeyDown)
  registerTasks(4)
  preloadImages(['/assets/icons/night.png', '/assets/icons/day.png'])
    .then(() => completeTasks(2))
    .catch(() => completeTasks(2))
  document.fonts.ready.then(() => completeTasks(1)).catch(() => completeTasks(1))
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentMouseDown)
  document.removeEventListener('keydown', onKeyDown)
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
}

function getOrbitControls() {
  const inst = orbitRef.value?.instance
  if (!inst)
    return null
  // Exposed shallowRef may be auto-unwrapped on the parent side.
  return inst?.value ?? inst
}

function resetOrbitToDefault() {
  const controls = getOrbitControls()
  if (!controls)
    return false

  controls.autoRotate = false
  controls.target.set(...ORBIT_TARGET)

  const camera = controls.object
  if (camera?.position?.set)
    camera.position.set(...CAMERA_POSITION)

  // Sync internal spherical state to the default pose.
  if (typeof controls.setAzimuthalAngle === 'function')
    controls.setAzimuthalAngle(DEFAULT_ORBIT_AZIMUTH)
  else if (typeof controls.update === 'function')
    controls.update()

  if (typeof controls.setPolarAngle === 'function')
    controls.setPolarAngle(ORBIT_POLAR_ANGLE)
  else if (typeof controls.update === 'function')
    controls.update()

  if (typeof controls.saveState === 'function')
    controls.saveState()

  return true
}

function startExperience() {
  hasStarted.value = true
  pendingOrbitResetFrames.value = 5
  nextTick(() => {
    resetOrbitToDefault()
    requestAnimationFrame(() => resetOrbitToDefault())
  })
}

function onCanvasLoop() {
  const controls = getOrbitControls()
  if (!controls)
    return

  if (pendingOrbitResetFrames.value > 0) {
    resetOrbitToDefault()
    pendingOrbitResetFrames.value -= 1
    return
  }

  // OrbitControls autoRotate advances during update().
  if (!isStartScreenVisible.value)
    return

  if (typeof controls.update === 'function')
    controls.update()
}
</script>

<template>
  <div class="relative h-screen w-screen overflow-hidden" :style="{ backgroundColor: pageBackgroundColor }">
    <TresCanvas
      :alpha="true"
      :clear-alpha="0"
      render-mode="always"
      @ready="onCanvasReady"
      @loop="onCanvasLoop"
      window-size
      @pointer-missed="closeElementMenu"
      class="relative z-[10]"
    >
      <Scene
        :dimensions="dimensions"
        :base-type="baseType"
        :cross-section="crossSection"
        :location="location"
        :is-night="isNight"
        :timber-color="timberColor"
        @element-click="openElementMenu"
      />
      <OrbitControls
        ref="orbitRef"
        make-default
        :enable-rotate="hasStarted"
        :enable-zoom="hasStarted"
        :enable-damping="true"
        :damping-factor="0.08"
        :auto-rotate="isStartScreenVisible"
        :auto-rotate-speed="0.6"
        :target="ORBIT_TARGET"
        :min-polar-angle="ORBIT_POLAR_ANGLE"
        :max-polar-angle="ORBIT_POLAR_ANGLE"
        :min-distance="ORBIT_MIN_DISTANCE"
        :max-distance="ORBIT_MAX_DISTANCE"
        :enable-pan="false"
      />
    </TresCanvas>

    <div v-if="hasStarted" ref="topbarRef" class="pointer-events-auto absolute inset-x-4 top-4 z-[12] flex items-start justify-between gap-4">
      <div class="flex items-start gap-2">
        <DayNightToggle v-model:is-night="isNight" />
        <!--<LocationSwitcher v-model:location="location" />-->
      </div>
      <PriceTag
        :dimensions="dimensions"
        :base-type="baseType"
        :cross-section="crossSection"
        :active="activePanel === 'info'"
        @toggle="togglePanel('info')"
      />
    </div>

    <Transition name="panel">
      <div
        v-if="hasStarted && activePanel && activePanel !== 'info'"
        ref="panelRef"
        class="ui-floating-panel pointer-events-auto absolute bottom-20 left-1/2 z-[11] max-h-[calc(100vh-7rem)] -translate-x-1/2 overflow-y-auto"
      >
        <ConfiguratorPanel
          v-if="activePanel === 'params'"
          v-model:dimensions="dimensions"
        />
        <BasePanel
          v-else-if="activePanel === 'base'"
          v-model:base-type="baseType"
        />
        <TimberPanel
          v-else-if="activePanel === 'timber'"
          v-model:cross-section="crossSection"
          v-model:timber-color="timberColor"
        />
        <OptionsPanel v-else-if="activePanel === 'options'" />
      </div>
    </Transition>

    <Transition name="modal">
      <div
        v-if="hasStarted && activePanel === 'info'"
        class="pointer-events-auto fixed inset-0 z-[40] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Информация и расчет"
        @click="closePanel"
      >
        <div class="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
        <div
          class="ui-floating-panel relative z-[1] w-[min(28rem,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto"
          @click.stop
        >
          <div class="flex items-start justify-between gap-3 px-4 pb-2 pt-3">
            <h2 class="m-0 text-base font-semibold text-slate-900">Информация</h2>
            <button
              type="button"
              class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40"
              aria-label="Закрыть"
              title="Закрыть"
              @click="closePanel"
            >
              ✕
            </button>
          </div>
          <InfoPanel
            :dimensions="dimensions"
            :base-type="baseType"
            :cross-section="crossSection"
          />
        </div>
      </div>
    </Transition>

    <div v-if="hasStarted" ref="toolbarRef">
      <BottomToolbar
        :active-panel="activePanel"
        :dimensions="dimensions"
        :base-type="baseType"
        :cross-section="crossSection"
        @toggle="togglePanel"
      />
    </div>

    <ElementMenu
      v-if="hasStarted && elementMenu"
      :element="elementMenu.element"
      :x="elementMenu.x"
      :y="elementMenu.y"
      @close="closeElementMenu"
    />
    <div
      v-if="isLoading"
      class="fixed inset-0 z-[60] flex items-center justify-center bg-white p-6 text-slate-900"
    >
      <p class="text-4xl font-semibold tabular-nums">{{ percent }}%</p>
    </div>
    <div
      v-else-if="isStartScreenVisible"
      class="absolute inset-0"
    >
      <h1
        class="pointer-events-none absolute inset-x-4 top-[28%] z-[0] m-0 -translate-y-1/2 text-center text-[clamp(3rem,8vw,6.5rem)] font-bold uppercase text-white leading-none"
      >
        Коннекторы<br>для бруса<br>[YOUR BRAND]
      </h1>
      <div class="pointer-events-auto absolute inset-0 z-[20] flex flex-col items-center justify-end p-6 text-center bottom-0">
        <div class="bg-white rounded-3xl max-w-md mx-auto p-6 mb-24">
          <p class="mb-6">
            Постройте беседку мечты и заставьте бабку-соседку лопнуть от зависти
          </p>
          <button
            type="button"
            class="rounded-full border border-slate-200 bg-white/90 px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm backdrop-blur-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40"
            @click="startExperience"
          >
            Начать
        </button>
        </div>
      </div>
      
    </div>
  </div>
</template>

<style scoped>
.panel-enter-active,
.panel-leave-active {
  transition: opacity 150ms ease-out, transform 150ms ease-out;
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translate(-50%, 0.5rem);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 150ms ease-out;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
