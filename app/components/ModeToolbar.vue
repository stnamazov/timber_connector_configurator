<script setup lang="ts">
import { computed } from 'vue'
import type { BaseType, ConstructionType, CrossSection } from '../constants/canopy'
import type { GarlandLayout } from '../constants/lighting'
import type { FurnitureLayout } from '../constants/furniture'
import type { CanopyDimensions } from '../constants/canopyConfig'
import type { AppMode, FoundationTab } from '../constants/modes'
import { APP_MODES } from '../constants/modes'

const activeMode = defineModel<AppMode>('activeMode', { required: true })
const activeTab = defineModel<FoundationTab>('activeTab', { required: true })
const dimensions = defineModel<CanopyDimensions>('dimensions', { required: true })
const baseType = defineModel<BaseType>('baseType', { required: true })
const crossSection = defineModel<CrossSection>('crossSection', { required: true })
const constructionType = defineModel<ConstructionType>('constructionType', { required: true })
const timberColor = defineModel<string>('timberColor', { required: true })
const garlandLayout = defineModel<GarlandLayout>('garlandLayout', { required: true })
const furnitureLayout = defineModel<FurnitureLayout>('furnitureLayout', { required: true })

const activeModeDef = computed(() => APP_MODES.find(mode => mode.id === activeMode.value)!)

function selectMode(mode: AppMode) {
  activeMode.value = mode
  const def = APP_MODES.find(item => item.id === mode)
  if (def?.tabs?.length)
    activeTab.value = def.tabs[0].id
}

function selectTab(tab: FoundationTab) {
  activeTab.value = tab
}
</script>

<template>
  <div class="pointer-events-auto absolute inset-x-0 bottom-0 z-[12] border-t border-slate-200 bg-white/95 backdrop-blur-sm">
    <nav
      class="flex gap-1 overflow-x-auto px-3 pt-3"
      aria-label="Режимы"
    >
      <button
        v-for="mode in APP_MODES"
        :key="mode.id"
        type="button"
        class="shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition"
        :class="activeMode === mode.id
          ? 'border-sky-400 bg-sky-50 text-slate-900'
          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'"
        :aria-pressed="activeMode === mode.id"
        @click="selectMode(mode.id)"
      >
        {{ mode.label }}
      </button>
    </nav>

    <nav
      v-if="activeModeDef.tabs?.length"
      class="mt-2 flex gap-1 overflow-x-auto border-t border-slate-100 px-3 pt-2"
      aria-label="Вкладки режима"
    >
      <button
        v-for="tab in activeModeDef.tabs"
        :key="tab.id"
        type="button"
        class="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition"
        :class="activeTab === tab.id
          ? 'bg-slate-900 text-white'
          : 'text-slate-600 hover:bg-slate-100'"
        :aria-selected="activeTab === tab.id"
        role="tab"
        @click="selectTab(tab.id)"
      >
        {{ tab.label }}
      </button>
    </nav>

    <div
      v-if="activeMode === 'foundation'"
      class="max-h-[min(40vh,18rem)] overflow-y-auto px-1 pb-4 pt-1"
      role="tabpanel"
    >
      <ConfiguratorPanel
        v-if="activeTab === 'dimensions'"
        v-model:dimensions="dimensions"
      />
      <BasePanel
        v-else-if="activeTab === 'base'"
        v-model:base-type="baseType"
      />
      <TimberPanel
        v-else-if="activeTab === 'timber'"
        v-model:cross-section="crossSection"
        v-model:timber-color="timberColor"
      />
      <ConstructionPanel
        v-else-if="activeTab === 'construction'"
        v-model:construction-type="constructionType"
      />
    </div>

    <div
      v-else-if="activeMode === 'lighting'"
      class="max-h-[min(40vh,18rem)] overflow-y-auto px-1 pb-4 pt-1"
      role="tabpanel"
    >
      <LightingPanel v-model:garland-layout="garlandLayout" />
    </div>

    <div
      v-else-if="activeMode === 'furniture'"
      class="max-h-[min(40vh,18rem)] overflow-y-auto px-1 pb-4 pt-1"
      role="tabpanel"
    >
      <FurniturePanel v-model:furniture-layout="furnitureLayout" />
    </div>
  </div>
</template>
