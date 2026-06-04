<script setup lang="ts">
/**
 * Примитив детали мебели.
 * Пол: position[1] — центр над anchorY (положительные значения вверх).
 * Потолок: position[1] — центр ниже anchorY (отрицательные значения вниз).
 */
export interface FurniturePieceSpec {
  position: [number, number, number]
  size: [number, number, number]
  color: string
}

const props = defineProps<{
  anchorY: number
  pieces: FurniturePieceSpec[]
}>()

function pieceCenter(piece: FurniturePieceSpec): [number, number, number] {
  return [
    piece.position[0],
    props.anchorY + piece.position[1],
    piece.position[2],
  ]
}
</script>

<template>
  <TresGroup>
    <TresMesh
      v-for="(piece, index) in pieces"
      :key="`furniture-piece-${index}`"
      :position="pieceCenter(piece)"
    >
      <TresBoxGeometry :args="piece.size" />
      <TresMeshStandardMaterial :color="piece.color" />
      <SketchEdges :deps="piece.size" />
    </TresMesh>
  </TresGroup>
</template>
