<script setup lang="ts">
import { useGLTF } from '@tresjs/cientos'
import { watch } from 'vue'
import { SWING_MODEL_PATH } from '../../constants/furniture'
import { applySwingBoneRig } from '../../utils/applySwingBoneRig'

const props = defineProps<{
  /** X центра перекладины крепления. */
  anchorX: number
  /** Y точки крепления к верхним брусьям. */
  anchorY: number
  /** Y пола внутри structure group. */
  floorY: number
}>()

const { state } = useGLTF(SWING_MODEL_PATH)

watch(
  () => [state.value?.scene, props.anchorY, props.floorY] as const,
  ([scene, anchorY, floorY]) => {
    if (!scene || !Number.isFinite(anchorY) || !Number.isFinite(floorY))
      return
    applySwingBoneRig(scene, { anchorY, floorY })
  },
  { immediate: true },
)
</script>

<template>
  <TresGroup :position="[anchorX, anchorY, 0]">
    <primitive
      v-if="state?.scene"
      :object="state.scene"
    />
  </TresGroup>
</template>
