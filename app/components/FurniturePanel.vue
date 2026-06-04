<script setup lang="ts">
import {
  FURNITURE_LAYOUTS,
  FURNITURE_LAYOUT_LABELS,
  FurnitureLayout,
} from '../constants/furniture'

const furnitureLayout = defineModel<FurnitureLayout>('furnitureLayout', { required: true })

const options = FURNITURE_LAYOUTS.map(layout => ({
  value: layout,
  label: FURNITURE_LAYOUT_LABELS[layout],
}))

function furniturePreviewClass(layout: FurnitureLayout): string {
  return `furniture-preview furniture-preview--${layout}`
}
</script>

<template>
  <div class="px-1 py-2">
    <OptionPicker
      v-model="furnitureLayout"
      :options="options"
      aria-label="Мебель и дополнительные элементы"
    >
      <template #visual="{ option }">
        <span
          class="furniture-preview-wrap"
          :class="furniturePreviewClass(option.value)"
          aria-hidden="true"
        />
      </template>
    </OptionPicker>
  </div>
</template>

<style scoped>
.furniture-preview-wrap {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 0.375rem;
  background: #f8fafc;
}

.furniture-preview-wrap::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 18%;
  width: 55%;
  height: 8%;
  transform: translateX(-50%);
  border-radius: 999px;
  background: #cbd5e1;
}

.furniture-preview--none::after {
  content: '—';
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: #94a3b8;
}

.furniture-preview--test::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 28%;
  width: 42%;
  height: 38%;
  transform: translateX(-50%);
  border: 2px solid #64748b;
  border-radius: 0.25rem;
  background: #e2e8f0;
}

.furniture-preview--swing::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 16%;
  width: 50%;
  height: 52%;
  transform: translateX(-50%);
  border-top: 3px solid #64748b;
  border-radius: 50% 50% 0 0 / 40% 40% 0 0;
  box-shadow: inset 0 -18px 0 0 #cbd5e1;
}
</style>
