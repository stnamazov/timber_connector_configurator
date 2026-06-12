<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { BaseType, CrossSection } from '../constants/canopy'
import type { GarlandLayout } from '../constants/lighting'
import type { FurnitureLayout } from '../constants/furniture'
import type { CanopyDimensions } from '../constants/canopyConfig'
import type { AppMode, EquipmentTab, FoundationTab } from '../constants/modes'
import {
  appModeFromMainView,
  EDITING_TABS,
  EQUIPMENT_TABS,
  mainViewFromAppMode,
  MAIN_VIEWS,
} from '../constants/modes'

const activeMode = defineModel<AppMode>('activeMode', { required: true })
const activeTab = defineModel<FoundationTab>('activeTab', { required: true })
const dimensions = defineModel<CanopyDimensions>('dimensions', { required: true })
const baseType = defineModel<BaseType>('baseType', { required: true })
const crossSection = defineModel<CrossSection>('crossSection', { required: true })
const timberColor = defineModel<string>('timberColor', { required: true })
const garlandLayout = defineModel<GarlandLayout>('garlandLayout', { required: true })
const furnitureLayouts = defineModel<FurnitureLayout[]>('furnitureLayouts', { required: true })

const equipmentTab = ref<EquipmentTab>('lighting')

const mainView = computed({
  get: () => mainViewFromAppMode(activeMode.value),
  set: (view) => {
    activeMode.value = appModeFromMainView(view, equipmentTab.value)
  },
})

const showPanel = computed(() => mainView.value !== 'overview')

watch(activeMode, (mode) => {
  if (mode === 'lighting' || mode === 'furniture')
    equipmentTab.value = mode
})

function setMainView(view: typeof MAIN_VIEWS[number]['id']) {
  mainView.value = view
}

function selectTab(tab: FoundationTab) {
  activeTab.value = tab
}

function selectEquipmentTab(tab: EquipmentTab) {
  equipmentTab.value = tab
  activeMode.value = tab
}
</script>

<template>
  <div class="pointer-events-auto w-full">
    <div class="flex justify-center px-3 pb-2 pt-1">
      <div
        class="ui-main-view-switch"
        role="group"
        aria-label="Разделы редактора"
      >
        <button
          v-for="view in MAIN_VIEWS"
          :key="view.id"
          type="button"
          class="ui-main-view-btn"
          :class="mainView === view.id
            ? 'ui-main-view-btn-active'
            : 'ui-main-view-btn-inactive'"
          :aria-pressed="mainView === view.id"
          :aria-label="view.label"
          :title="view.label"
          @click="setMainView(view.id)"
        >
          <MainViewIcon :view="view.id" />
        </button>
      </div>
    </div>

    <div
      v-if="showPanel"
      class="border-t border-slate-200 bg-white/95 backdrop-blur-sm"
    >
      <nav
        v-if="mainView === 'editing'"
        class="ui-scroll-x-center px-3 pt-3"
        aria-label="Параметры конструкции"
      >
        <div class="ui-scroll-x-center-track gap-1">
          <button
            v-for="tab in EDITING_TABS"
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
        </div>
      </nav>

      <nav
        v-else-if="mainView === 'equipment'"
        class="ui-scroll-x-center px-3 pt-3"
        aria-label="Комплектация"
      >
        <div class="ui-scroll-x-center-track gap-1">
          <button
            v-for="tab in EQUIPMENT_TABS"
            :key="tab.id"
            type="button"
            class="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition"
            :class="equipmentTab === tab.id
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'"
            :aria-selected="equipmentTab === tab.id"
            role="tab"
            @click="selectEquipmentTab(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
      </nav>

      <div
        v-if="mainView === 'editing'"
        class="max-h-[min(38dvh,18rem)] overflow-y-auto pb-4 pt-1"
        role="tabpanel"
      >
        <div class="ui-scroll-x-center px-1">
          <div class="ui-scroll-x-center-track [&>*]:min-w-full">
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
            />
            <TimberColorPanel
              v-else-if="activeTab === 'color'"
              v-model:timber-color="timberColor"
            />
          </div>
        </div>
      </div>

      <div
        v-else-if="mainView === 'equipment' && equipmentTab === 'lighting'"
        class="max-h-[min(38dvh,18rem)] overflow-y-auto pb-4 pt-1"
        role="tabpanel"
      >
        <div class="ui-scroll-x-center px-1">
          <div class="ui-scroll-x-center-track [&>*]:min-w-full">
            <LightingPanel v-model:garland-layout="garlandLayout" />
          </div>
        </div>
      </div>

      <div
        v-else-if="mainView === 'equipment' && equipmentTab === 'furniture'"
        class="max-h-[min(38dvh,18rem)] overflow-y-auto pb-4 pt-1"
        role="tabpanel"
      >
        <div class="ui-scroll-x-center px-1">
          <div class="ui-scroll-x-center-track [&>*]:min-w-full">
            <FurniturePanel v-model:furniture-layouts="furnitureLayouts" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
