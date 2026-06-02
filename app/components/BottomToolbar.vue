<script setup lang="ts">
import { computed } from 'vue'
import type { BaseType, CrossSection } from '../constants/canopy'
import type { PrimitiveDimensions } from '../composables/usePrimitiveDimensions'
import { formatCanopyPrice } from '../utils/price'

export type ToolbarPanel = 'params' | 'base' | 'timber' | 'options' | 'info'

const props = defineProps<{
  activePanel: ToolbarPanel | null
  dimensions: PrimitiveDimensions
  baseType: BaseType
  crossSection: CrossSection
}>()

const emit = defineEmits<{
  toggle: [panel: ToolbarPanel]
}>()

interface ButtonDef {
  id: Exclude<ToolbarPanel, 'info'>
  label: string
}

const buttons: ButtonDef[] = [
  { id: 'params', label: 'Параметры' },
  { id: 'base', label: 'Основание' },
  { id: 'timber', label: 'Брус' },
  { id: 'options', label: 'Опции' },
]

const priceLabel = computed(() =>
  formatCanopyPrice(
    props.dimensions.width,
    props.dimensions.depth,
    props.dimensions.height,
    props.baseType,
    props.crossSection,
  ),
)

function onClick(panel: ToolbarPanel) {
  emit('toggle', panel)
}
</script>

<template>
  <div
    class="pointer-events-auto absolute bottom-5 left-1/2 z-[12] flex -translate-x-1/2 items-center"
  >
    <nav
      class="ui-glass-pill flex gap-1.5 p-1.5"
      aria-label="Главная панель действий"
    >
      <button
        v-for="btn in buttons"
        :key="btn.id"
        type="button"
        class="ui-toolbar-btn"
        :class="{ 'ui-toolbar-btn-active': activePanel === btn.id }"
        :aria-label="btn.label"
        :aria-pressed="activePanel === btn.id"
        :title="btn.label"
        @click="onClick(btn.id)"
      >
        <span class="ui-toolbar-btn-inner">
          <svg
            v-if="btn.id === 'params'"
            class="size-[1.35rem]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M4 6h10" />
            <path d="M18 6h2" />
            <circle cx="16" cy="6" r="2" />
            <path d="M4 12h2" />
            <path d="M10 12h10" />
            <circle cx="8" cy="12" r="2" />
            <path d="M4 18h12" />
            <path d="M20 18h0" />
            <circle cx="18" cy="18" r="2" />
          </svg>
          <svg
            v-else-if="btn.id === 'base'"
            class="size-[1.35rem]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 20h18" />
            <rect x="5" y="14" width="14" height="4" rx="0.5" />
            <path d="M8 14V9a4 4 0 0 1 8 0v5" />
          </svg>
          <svg
            v-else-if="btn.id === 'timber'"
            class="size-[1.35rem]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="14" width="4" height="6" rx="0.5" />
            <rect x="10" y="10" width="4" height="10" rx="0.5" />
            <rect x="16" y="6" width="4" height="14" rx="0.5" />
            <path d="M3 20h18" />
          </svg>
          <svg
            v-else-if="btn.id === 'options'"
            class="size-[1.35rem]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 4v3" />
            <path d="M12 17v3" />
            <circle cx="12" cy="12" r="2.4" />
            <path d="M4.93 4.93l2.12 2.12" />
            <path d="M16.95 16.95l2.12 2.12" />
            <path d="M4 12h3" />
            <path d="M17 12h3" />
            <path d="M4.93 19.07l2.12-2.12" />
            <path d="M16.95 7.05l2.12-2.12" />
          </svg>
        </span>
      </button>
    </nav>
  </div>
</template>
