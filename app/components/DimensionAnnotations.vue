<script setup lang="ts">
import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace } from 'three'
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue'
import type { CanopyDimensions } from '../constants/canopyConfig'
import { BaseType, FOUNDATION_HEIGHT } from '../constants/canopy'
import { coerceCanopyDimension } from '../utils/canopyDimensions'

const props = defineProps<{
  dimensions: CanopyDimensions
  baseType: BaseType
}>()

const DIM_COLOR = '#334155'
const OFFSET = 0.45
const EXT = 0.25
const ARROW = 0.12

const baseY = computed(() => (props.baseType === BaseType.Slab ? FOUNDATION_HEIGHT : 0))
const width = computed(() => coerceCanopyDimension(props.dimensions.width, 2.5))
const depth = computed(() => coerceCanopyDimension(props.dimensions.depth, 2.5))
const height = computed(() => coerceCanopyDimension(props.dimensions.height, 2.5))
const halfW = computed(() => width.value / 2)
const halfD = computed(() => depth.value / 2)

function pushSegment(out: number[], a: [number, number, number], b: [number, number, number]) {
  out.push(a[0], a[1], a[2], b[0], b[1], b[2])
}

function pushArrow(out: number[], tip: [number, number, number], dir: [number, number, number]) {
  const [dx, dy, dz] = dir
  const len = Math.hypot(dx, dy, dz) || 1
  const ux = dx / len
  const uy = dy / len
  const uz = dz / len
  const sideA: [number, number, number] = [
    tip[0] - ux * ARROW + uz * ARROW * 0.6,
    tip[1] - uy * ARROW - ux * ARROW * 0.6,
    tip[2] - uz * ARROW + ux * ARROW * 0.6,
  ]
  const sideB: [number, number, number] = [
    tip[0] - ux * ARROW - uz * ARROW * 0.6,
    tip[1] - uy * ARROW + ux * ARROW * 0.6,
    tip[2] - uz * ARROW - ux * ARROW * 0.6,
  ]
  pushSegment(out, sideA, tip)
  pushSegment(out, sideB, tip)
}

const linePositions = computed(() => {
  const out: number[] = []
  const y = baseY.value + 0.05
  const topY = baseY.value + height.value
  const zDim = halfD.value + OFFSET
  const xDim = halfW.value + OFFSET

  // Width (X)
  pushSegment(out, [-halfW.value, y, halfD.value], [-halfW.value, y, zDim])
  pushSegment(out, [halfW.value, y, halfD.value], [halfW.value, y, zDim])
  pushSegment(out, [-halfW.value, y, zDim], [halfW.value, y, zDim])
  pushArrow(out, [-halfW.value, y, zDim], [1, 0, 0])
  pushArrow(out, [halfW.value, y, zDim], [-1, 0, 0])

  // Depth (Z)
  pushSegment(out, [halfW.value, y, -halfD.value], [xDim, y, -halfD.value])
  pushSegment(out, [halfW.value, y, halfD.value], [xDim, y, halfD.value])
  pushSegment(out, [xDim, y, -halfD.value], [xDim, y, halfD.value])
  pushArrow(out, [xDim, y, -halfD.value], [0, 0, 1])
  pushArrow(out, [xDim, y, halfD.value], [0, 0, -1])

  // Height (Y)
  pushSegment(out, [halfW.value, baseY.value, halfD.value], [xDim + EXT, baseY.value, halfD.value])
  pushSegment(out, [halfW.value, topY, halfD.value], [xDim + EXT, topY, halfD.value])
  pushSegment(out, [xDim + EXT, baseY.value, halfD.value], [xDim + EXT, topY, halfD.value])
  pushArrow(out, [xDim + EXT, baseY.value, halfD.value], [0, 1, 0])
  pushArrow(out, [xDim + EXT, topY, halfD.value], [0, -1, 0])

  return new Float32Array(out)
})

interface LabelSpec {
  key: string
  text: string
  position: [number, number, number]
  scale: number
}

const labels = computed<LabelSpec[]>(() => [
  {
    key: 'width',
    text: `${width.value.toFixed(2)} м`,
    position: [0, baseY.value + 0.05, halfD.value + OFFSET + 0.15],
    scale: 0.55,
  },
  {
    key: 'depth',
    text: `${depth.value.toFixed(2)} м`,
    position: [halfW.value + OFFSET + 0.15, baseY.value + 0.05, 0],
    scale: 0.55,
  },
  {
    key: 'height',
    text: `${height.value.toFixed(2)} м`,
    position: [halfW.value + OFFSET + EXT + 0.2, baseY.value + height.value / 2, halfD.value],
    scale: 0.55,
  },
])

const lineGeometry = shallowRef<BufferGeometry | null>(null)

watch(linePositions, (positions) => {
  lineGeometry.value?.dispose()
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  lineGeometry.value = geometry
}, { immediate: true })

onBeforeUnmount(() => {
  lineGeometry.value?.dispose()
})

function createLabelTexture(text: string) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx)
    return null

  const font = '600 32px system-ui, sans-serif'
  ctx.font = font
  const metrics = ctx.measureText(text)
  const padX = 14
  const padY = 10
  canvas.width = Math.ceil(metrics.width + padX * 2)
  canvas.height = 48

  ctx.font = font
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#cbd5e1'
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2)

  ctx.fillStyle = '#0f172a'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, padX, canvas.height / 2)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

const labelTextures = shallowRef<Map<string, CanvasTexture>>(new Map())

watch(labels, (next) => {
  const prev = labelTextures.value
  const map = new Map<string, CanvasTexture>()
  for (const label of next) {
    const existing = prev.get(label.key)
    if (existing) {
      existing.dispose()
    }
    const texture = createLabelTexture(label.text)
    if (texture)
      map.set(label.key, texture)
  }
  prev.forEach(tex => tex.dispose())
  labelTextures.value = map
}, { immediate: true, deep: true })

onBeforeUnmount(() => {
  labelTextures.value.forEach(tex => tex.dispose())
  labelTextures.value.clear()
})
</script>

<template>
  <TresGroup>
    <TresLineSegments v-if="lineGeometry" :geometry="lineGeometry">
      <TresLineBasicMaterial
        :color="DIM_COLOR"
        :depth-test="false"
        :transparent="true"
        :opacity="0.95"
      />
    </TresLineSegments>

    <TresSprite
      v-for="label in labels"
      :key="label.key"
      :position="label.position"
      :scale="[label.scale, label.scale * 0.28, 1]"
    >
      <TresSpriteMaterial
        v-if="labelTextures.get(label.key)"
        :map="labelTextures.get(label.key)"
        :transparent="true"
        :depth-test="false"
        :size-attenuation="true"
      />
    </TresSprite>
  </TresGroup>
</template>
