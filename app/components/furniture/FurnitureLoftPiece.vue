<script setup lang="ts">
import { useGLTF } from '@tresjs/cientos'
import { computed, inject, onBeforeUnmount, watch, type ComputedRef } from 'vue'
import { SKETCH_EDGE_COLOR_DAY } from '../../constants/sketchEdges'
import { LOFT_MODEL_PATH } from '../../constants/furniture'
import { alignModelToFloorPlane } from '../../utils/alignModelToFloor'
import {
  applySketchStyleToGltf,
  disposeSketchStyleFromGltf,
} from '../../utils/applySketchStyleToGltf'

const props = defineProps<{
  /** Y пола внутри structure group. */
  floorY: number
}>()

const injectedEdgeColor = inject<ComputedRef<string>>(
  'sketchEdgeColor',
  computed(() => SKETCH_EDGE_COLOR_DAY),
)

const { state } = useGLTF(LOFT_MODEL_PATH)

let styleHandle: ReturnType<typeof applySketchStyleToGltf> | null = null

function prepareScene() {
  const scene = state.value?.scene
  if (!scene)
    return

  scene.position.set(0, 0, 0)
  alignModelToFloorPlane(scene)
  styleHandle = applySketchStyleToGltf(scene, {
    edgeColor: injectedEdgeColor.value,
  })
}

watch(
  () => state.value?.scene,
  (scene, _, onCleanup) => {
    if (!scene)
      return

    prepareScene()

    onCleanup(() => {
      disposeSketchStyleFromGltf(scene)
      styleHandle = null
    })
  },
  { immediate: true },
)

watch(injectedEdgeColor, (color) => {
  styleHandle?.setEdgeColor(color)
})

onBeforeUnmount(() => {
  if (state.value?.scene)
    disposeSketchStyleFromGltf(state.value.scene)
  styleHandle = null
})
</script>

<template>
  <TresGroup :position="[0, floorY, 0]">
    <primitive
      v-if="state?.scene"
      :object="state.scene"
    />
  </TresGroup>
</template>
