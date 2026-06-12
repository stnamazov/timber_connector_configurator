<script setup lang="ts">
import { computed } from 'vue'
import {
  FurnitureLayout,
  computeSwingAnchorX,
  computeSwingAnchorY,
  furnitureAnchorY,
  isPlaceableFurnitureLayout,
  type FurnitureAnchors,
} from '../../constants/furniture'
import FurnitureGardenSetPiece from './FurnitureGardenSetPiece.vue'
import FurnitureSwingPiece from './FurnitureSwingPiece.vue'
import FurnitureTestPiece from './FurnitureTestPiece.vue'

const props = defineProps<{
  layouts: FurnitureLayout[]
  anchors: FurnitureAnchors
  /** Ширина конструкции (м) — для позиции качелей. */
  width: number
  /** Сечение стойки (м). */
  pillarSize: number
}>()

const activeLayouts = computed(() =>
  props.layouts.filter(isPlaceableFurnitureLayout),
)

const swingAnchorX = computed(() =>
  computeSwingAnchorX(props.width, props.pillarSize),
)

const swingAnchorY = computed(() =>
  computeSwingAnchorY(props.anchors, props.pillarSize),
)

function anchorYFor(layout: Exclude<FurnitureLayout, FurnitureLayout.None>) {
  return furnitureAnchorY(layout, props.anchors)
}
</script>

<template>
  <template
    v-for="layout in activeLayouts"
    :key="layout"
  >
    <FurnitureTestPiece
      v-if="layout === FurnitureLayout.Test && anchorYFor(layout) != null"
      :anchor-y="anchorYFor(layout)!"
    />
    <FurnitureGardenSetPiece
      v-else-if="layout === FurnitureLayout.GardenSet1 && anchorYFor(layout) != null"
      :anchor-y="anchorYFor(layout)!"
    />
    <FurnitureSwingPiece
      v-else-if="layout === FurnitureLayout.Swing && anchorYFor(layout) != null"
      :anchor-x="swingAnchorX"
      :anchor-y="swingAnchorY"
      :floor-y="anchors.floor"
    />
  </template>
</template>
