<script setup lang="ts">
import { reactive } from 'vue'
import type { CanopyDimensions } from '../constants/canopyConfig'
import { formatCanopyDimension, normalizeCanopyDimension } from '../utils/canopyDimensions'

const dimensions = defineModel<CanopyDimensions>('dimensions', { required: true })

const fields = [
  { key: 'width' as const, label: 'Ширина (X)' },
  { key: 'height' as const, label: 'Высота (Y)' },
  { key: 'depth' as const, label: 'Глубина (Z)' },
]

/** Черновик текста в поле, пока пользователь стирает значение. */
const drafts = reactive<Partial<Record<keyof CanopyDimensions, string>>>({})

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
</script>

<template>
  <div class="px-1 py-2">
    <form
      class="flex flex-col gap-2.5"
      @submit.prevent
    >
      <label
        v-for="field in fields"
        :key="field.key"
        class="flex flex-col gap-1"
      >
        <span class="ui-field-label">{{ field.label }}</span>
        <input
          :value="inputValue(field.key)"
          type="number"
          min="0.1"
          max="6"
          step="0.1"
          class="ui-input"
          @input="onInput(field.key, $event)"
          @blur="onBlur(field.key)"
        >
      </label>
    </form>
  </div>
</template>
