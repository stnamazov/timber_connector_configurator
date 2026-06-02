<script setup lang="ts">
import { computed } from 'vue'
import { JOINT_LABELS } from '../constants/canopy'
import type { SceneElement } from '../types/scene-element'

const props = defineProps<{
  element: SceneElement
  x: number
  y: number
}>()

defineEmits<{
  close: []
}>()

const title = computed(() => {
  switch (props.element.kind) {
    case 'pillar':
      return `Стойка #${props.element.index + 1}`
    case 'beam':
      return `Перемычка #${props.element.index + 1}`
    case 'joint':
      return `Крепление: ${JOINT_LABELS[props.element.jointType]}`
  }
})

const actions = [
  { id: 'replace', label: 'Заменить' },
  { id: 'remove', label: 'Удалить' },
  { id: 'properties', label: 'Свойства' },
]
</script>

<template>
  <div
    class="pointer-events-auto absolute z-20 min-w-44 translate-x-2 translate-y-2 rounded-lg border border-slate-400/30 bg-slate-900/95 p-2 text-slate-50 shadow-[0_10px_30px_rgb(0_0_0/0.35)] backdrop-blur-sm"
    :style="{ left: `${x}px`, top: `${y}px` }"
    @click.stop
    @pointerdown.stop
  >
    <header class="mb-1 flex items-center justify-between gap-2 border-b border-slate-400/20 px-2 pb-1.5 pt-1">
      <span class="text-[0.8125rem] font-semibold text-slate-300">{{ title }}</span>
      <button
        type="button"
        class="size-5 shrink-0 cursor-pointer appearance-none border-0 bg-transparent p-0 text-lg leading-none text-slate-400 hover:text-slate-50"
        aria-label="Закрыть"
        @click="$emit('close')"
      >
        ×
      </button>
    </header>
    <ul class="m-0 flex list-none flex-col p-0">
      <li
        v-for="action in actions"
        :key="action.id"
      >
        <button
          type="button"
          class="w-full cursor-not-allowed appearance-none rounded-md border-0 bg-transparent px-2 py-1.5 text-left text-sm text-slate-500 disabled:cursor-not-allowed enabled:cursor-pointer enabled:text-slate-50 enabled:hover:bg-sky-400/15"
          disabled
        >
          {{ action.label }}
        </button>
      </li>
    </ul>
  </div>
</template>
