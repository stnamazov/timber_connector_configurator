<script setup lang="ts">
import { computed } from 'vue'
import {
  FurnitureLayout,
  computeSwingAnchorY,
  computeSwingAnchorZ,
  furnitureAnchorY,
  isPlaceableFurnitureLayout,
  type FurnitureAnchors,
} from '../../constants/furniture'
import FurnitureLoftPiece from './FurnitureLoftPiece.vue'
import FurnitureSwingPiece from './FurnitureSwingPiece.vue'
import FurnitureTestPiece from './FurnitureTestPiece.vue'

const props = defineProps<{
  layouts: FurnitureLayout[]
  anchors: FurnitureAnchors
  /** Ширина конструкции (м). */
  width: number
  /** Глубина конструкции (м) — для позиции качелей. */
  depth: number
  /** Сечение стойки (м). */
  pillarSize: number
}>()

const activeLayouts = computed(() =>
  props.layouts.filter(isPlaceableFurnitureLayout),
)

const swingAnchorZ = computed(() =>
  computeSwingAnchorZ(props.depth, props.pillarSize),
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
    <FurnitureLoftPiece
      v-else-if="layout === FurnitureLayout.Loft"
      :floor-y="anchors.floor"
    />
    <FurnitureSwingPiece
      v-else-if="layout === FurnitureLayout.Swing && anchorYFor(layout) != null"
      :anchor-z="swingAnchorZ"
      :anchor-y="swingAnchorY"
      :floor-y="anchors.floor"
    />
  </template>
</template>
