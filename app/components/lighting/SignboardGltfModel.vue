<script setup lang="ts">
import { useGLTF } from '@tresjs/cientos'
import { Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D } from 'three'
import { onBeforeUnmount, toRef, watch } from 'vue'
import type { SignboardTextureOptions } from '../../utils/applySignboardUnlitTexture'
import { applySignboardBaseMaterial, applySignboardUnlitTexture } from '../../utils/applySignboardUnlitTexture'

const props = withDefaults(
  defineProps<{
    path: string
    signboardTexturePath?: string
    signboardTextureOptions?: SignboardTextureOptions
    signboardMeshName?: string
    signboardBaseMeshName?: string
    castShadow?: boolean
    receiveShadow?: boolean
  }>(),
  {
    signboardMeshName: 'Signboard_Image',
    signboardBaseMeshName: 'Signboard_Base',
    castShadow: false,
    receiveShadow: false,
  },
)

let signboardImageMaterial: MeshBasicMaterial | null = null
let signboardBaseMaterial: MeshStandardMaterial | null = null

function disposeMaterials() {
  signboardImageMaterial?.dispose()
  signboardImageMaterial = null
  signboardBaseMaterial?.dispose()
  signboardBaseMaterial = null
}

function applyMaterials(root: Object3D) {
  disposeMaterials()

  root.traverse((child) => {
    if (!(child instanceof Mesh))
      return

    child.castShadow = props.castShadow
    child.receiveShadow = props.receiveShadow

    if (child.name === props.signboardBaseMeshName)
      signboardBaseMaterial = applySignboardBaseMaterial(child)

    if (props.signboardTexturePath && child.name === props.signboardMeshName) {
      signboardImageMaterial = applySignboardUnlitTexture(
        child,
        props.signboardTexturePath,
        props.signboardTextureOptions,
      )
      child.material = signboardImageMaterial
    }
  })
}

const { state } = useGLTF(toRef(props, 'path'))

watch(state, (gltf) => {
  if (!gltf?.scene)
    return
  applyMaterials(gltf.scene)
}, { immediate: true })

onBeforeUnmount(disposeMaterials)
</script>

<template>
  <primitive
    v-if="state?.scene"
    :object="state.scene"
  />
</template>
