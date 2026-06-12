<script setup lang="ts">
import { computed } from 'vue'
import {
  FurnitureLayout,
  computeSwingAnchorX,
  computeSwingAnchorY,
  furnitureAnchorY,
  type FurnitureAnchors,
} from '../../constants/furniture'
import FurnitureSwingPiece from './FurnitureSwingPiece.vue'
import FurnitureTestPiece from './FurnitureTestPiece.vue'

const props = defineProps<{
  layout: FurnitureLayout
  anchors: FurnitureAnchors
  /** Ширина конструкции (м) — для позиции качелей. */
  width: number
  /** Сечение стойки (м). */
  pillarSize: number
}>()

const anchorY = computed(() => furnitureAnchorY(props.layout, props.anchors))

const swingAnchorX = computed(() =>
  computeSwingAnchorX(props.width, props.pillarSize),
)

const swingAnchorY = computed(() =>
  computeSwingAnchorY(props.anchors, props.pillarSize),
)
</script>

<template>
  <FurnitureTestPiece
    v-if="layout === FurnitureLayout.Test && anchorY != null"
    :anchor-y="anchorY"
  />
  <FurnitureSwingPiece
    v-else-if="layout === FurnitureLayout.Swing && anchorY != null"
    :anchor-x="swingAnchorX"
    :anchor-y="swingAnchorY"
    :floor-y="anchors.floor"
  />
</template>
