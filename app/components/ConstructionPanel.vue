<script setup lang="ts">
import {
  CONSTRUCTION_TYPES,
  CONSTRUCTION_TYPE_LABELS,
  type ConstructionType,
} from '../constants/canopy'

const constructionType = defineModel<ConstructionType>('constructionType', { required: true })

const options = CONSTRUCTION_TYPES.map(type => ({
  value: type,
  label: CONSTRUCTION_TYPE_LABELS[type],
}))
</script>

<template>
  <div class="px-1 py-2">
    <OptionPicker
      v-model="constructionType"
      :options="options"
      aria-label="Тип конструкции"
    >
      <template #visual>
        <span class="flex size-full items-center justify-center text-slate-500">
          <svg viewBox="0 0 32 32" class="size-9" aria-hidden="true">
            <path
              d="M4 14 16 6l12 8v12H4V14Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linejoin="round"
            />
            <path
              d="M12 26V18h8v8"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
            />
          </svg>
        </span>
      </template>
    </OptionPicker>
  </div>
</template>
