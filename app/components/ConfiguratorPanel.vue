<script setup lang="ts">
import { MinusIcon, PlusIcon } from '@heroicons/vue/24/outline'
import { onBeforeUnmount, reactive } from 'vue'
import { MIN_CANOPY_SIZE } from '../constants/canopyConfig'
import type { CanopyDimensions } from '../constants/canopyConfig'
import {
  formatCanopyDimension,
  MAX_CANOPY_SIZE,
  normalizeCanopyDimension,
} from '../utils/canopyDimensions'

const DIMENSION_STEP = 0.1
const REPEAT_INTERVAL_MS = 500

const dimensions = defineModel<CanopyDimensions>('dimensions', { required: true })

const fields = [
  { key: 'width' as const, label: 'Ширина, м' },
  { key: 'depth' as const, label: 'Длина, м' },
  { key: 'height' as const, label: 'Высота, м' },
]

/** Черновик текста в поле, пока пользователь стирает значение. */
const drafts = reactive<Partial<Record<keyof CanopyDimensions, string>>>({})

let repeatTimer: ReturnType<typeof setInterval> | null = null

function inputValue(key: keyof CanopyDimensions): string {
  if (drafts[key] !== undefined)
    return drafts[key]!
  return formatCanopyDimension(dimensions.value[key])
}

function onInput(key: keyof CanopyDimensions, event: Event) {
  const raw = (event.target as HTMLInputElement).value
  drafts[key] = raw

  const next = normalizeCanopyDimension(raw)
  if (next != null)
    dimensions.value[key] = next
}

function onBlur(key: keyof CanopyDimensions) {
  delete drafts[key]

  const next = normalizeCanopyDimension(dimensions.value[key])
  if (next != null)
    dimensions.value[key] = next
}

function canDecrease(key: keyof CanopyDimensions): boolean {
  return dimensions.value[key] > MIN_CANOPY_SIZE + 1e-9
}

function canIncrease(key: keyof CanopyDimensions): boolean {
  return dimensions.value[key] < MAX_CANOPY_SIZE - 1e-9
}

function adjustDimension(key: keyof CanopyDimensions, delta: number) {
  delete drafts[key]

  const next = Math.round((dimensions.value[key] + delta) * 10) / 10
  dimensions.value[key] = Math.min(
    MAX_CANOPY_SIZE,
    Math.max(MIN_CANOPY_SIZE, next),
  )
}

function stopRepeat() {
  if (repeatTimer != null) {
    clearInterval(repeatTimer)
    repeatTimer = null
  }
  window.removeEventListener('pointerup', stopRepeat)
  window.removeEventListener('pointercancel', stopRepeat)
}

function startRepeat(key: keyof CanopyDimensions, delta: number) {
  stopRepeat()

  const tick = () => {
    if (delta < 0 && !canDecrease(key)) {
      stopRepeat()
      return
    }
    if (delta > 0 && !canIncrease(key)) {
      stopRepeat()
      return
    }
    adjustDimension(key, delta)
  }

  tick()
  repeatTimer = setInterval(tick, REPEAT_INTERVAL_MS)
  window.addEventListener('pointerup', stopRepeat)
  window.addEventListener('pointercancel', stopRepeat)
}

function onStepPointerDown(key: keyof CanopyDimensions, delta: number) {
  if (delta < 0 && !canDecrease(key))
    return
  if (delta > 0 && !canIncrease(key))
    return
  startRepeat(key, delta)
}

onBeforeUnmount(stopRepeat)
</script>

<template>
  <div class="px-1 py-2">
    <form
      class="flex flex-col items-center gap-2.5 md:flex-row md:justify-center md:gap-3"
      @submit.prevent
    >
      <label
        v-for="field in fields"
        :key="field.key"
        class="flex w-full max-w-[240px] flex-col items-center gap-1"
      >
        <span class="ui-field-label text-center">{{ field.label }}</span>
        <div class="ui-dimension-stepper">
          <button
            type="button"
            class="ui-dimension-step"
            :disabled="!canDecrease(field.key)"
            :aria-label="`Уменьшить ${field.label}`"
            @pointerdown.prevent="onStepPointerDown(field.key, -DIMENSION_STEP)"
            @pointerleave="stopRepeat"
          >
            <MinusIcon class="size-4" aria-hidden="true" />
          </button>
          <input
            :value="inputValue(field.key)"
            type="number"
            min="0.1"
            max="6"
            step="0.1"
            class="ui-input min-w-0 flex-1"
            @input="onInput(field.key, $event)"
            @blur="onBlur(field.key)"
          >
          <button
            type="button"
            class="ui-dimension-step"
            :disabled="!canIncrease(field.key)"
            :aria-label="`Увеличить ${field.label}`"
            @pointerdown.prevent="onStepPointerDown(field.key, DIMENSION_STEP)"
            @pointerleave="stopRepeat"
          >
            <PlusIcon class="size-4" aria-hidden="true" />
          </button>
        </div>
      </label>
    </form>
  </div>
</template>
