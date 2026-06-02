<script setup lang="ts">
import { BufferGeometry, EdgesGeometry, type LineSegments } from 'three'
import { computed, inject, nextTick, onBeforeUnmount, shallowRef, watch, type ComputedRef } from 'vue'
import { SKETCH_EDGE_COLOR_DAY } from '../constants/sketchEdges'

const props = withDefaults(
  defineProps<{
    color?: string
    opacity?: number
    /** Min face-angle in degrees for an edge to be drawn. */
    threshold?: number
    /**
     * Any reactive value that should trigger a rebuild of the edge geometry
     * (e.g. the parent mesh's args / geometry instance). Use whenever the
     * parent's BufferGeometry can change while the mesh stays mounted.
     */
    deps?: unknown
  }>(),
  {
    color: undefined,
    opacity: 0.35,
    threshold: 30,
  },
)

const injectedEdgeColor = inject<ComputedRef<string>>('sketchEdgeColor')

const resolvedColor = computed(
  () => props.color ?? injectedEdgeColor?.value ?? SKETCH_EDGE_COLOR_DAY,
)

const lineSegmentsRef = shallowRef<LineSegments>()
let currentEdges: EdgesGeometry | null = null

function rebuild() {
  const segments = lineSegmentsRef.value
  if (!segments)
    return
  const parent = segments.parent as unknown as { geometry?: unknown } | null
  const parentGeometry = parent?.geometry
  if (!(parentGeometry instanceof BufferGeometry))
    return

  const next = new EdgesGeometry(parentGeometry, props.threshold)
  const previous = currentEdges
  currentEdges = next
  segments.geometry = next
  previous?.dispose()
}

watch(
  () => [lineSegmentsRef.value, props.threshold, props.deps] as const,
  () => nextTick(rebuild),
  { flush: 'post' },
)

onBeforeUnmount(() => {
  currentEdges?.dispose()
  currentEdges = null
})
</script>

<template>
  <TresLineSegments ref="lineSegmentsRef">
    <TresLineBasicMaterial
      :color="resolvedColor"
      :transparent="true"
      :opacity="opacity"
      :depth-write="false"
    />
  </TresLineSegments>
</template>
