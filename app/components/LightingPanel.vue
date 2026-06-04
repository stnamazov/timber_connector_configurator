<script setup lang="ts">
import {
  SELECTABLE_GARLAND_LAYOUTS,
  GARLAND_LAYOUT_LABELS,
  type GarlandLayout,
} from '../constants/lighting'

const garlandLayout = defineModel<GarlandLayout>('garlandLayout', { required: true })

const options = SELECTABLE_GARLAND_LAYOUTS.map(layout => ({
  value: layout,
  label: GARLAND_LAYOUT_LABELS[layout],
}))

function layoutPreviewClass(layout: GarlandLayout): string {
  return `lighting-preview lighting-preview--${layout}`
}
</script>

<template>
  <div class="px-1 py-2">
    <OptionPicker
      v-model="garlandLayout"
      :options="options"
      aria-label="Вариант освещения"
    >
      <template #visual="{ option }">
        <span
          class="lighting-preview-wrap"
          :class="layoutPreviewClass(option.value)"
          aria-hidden="true"
        />
      </template>
    </OptionPicker>
  </div>
</template>

<style scoped>
.lighting-preview-wrap {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 0.375rem;
  background: linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%);
}

.lighting-preview-wrap::before,
.lighting-preview-wrap::after {
  content: '';
  position: absolute;
  inset: 18%;
  border-radius: 0.125rem;
}

.lighting-preview--cross::before {
  inset: 22% 38%;
  border: none;
  background: linear-gradient(
    45deg,
    transparent calc(50% - 1px),
    #f59e0b calc(50% - 1px),
    #f59e0b calc(50% + 1px),
    transparent calc(50% + 1px)
  ),
  linear-gradient(
    -45deg,
    transparent calc(50% - 1px),
    #f59e0b calc(50% - 1px),
    #f59e0b calc(50% + 1px),
    transparent calc(50% + 1px)
  );
}

.lighting-preview--perimeter::before {
  border: 2px solid #f59e0b;
  background: transparent;
}

.lighting-preview--none::before {
  border: 2px dashed #94a3b8;
  background: transparent;
}

.lighting-preview--ozon::before {
  inset: 24%;
  background: #005bff;
  border-radius: 0.25rem;
}

.lighting-preview--wildberries::before {
  inset: 24%;
  background: linear-gradient(90deg, #cb11ab 0%, #481173 100%);
  border-radius: 0.25rem;
}
</style>
