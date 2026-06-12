import {
  Color,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  type Material,
  type Object3D,
} from 'three'
import { SKETCH_EDGE_COLOR_DAY } from '../constants/sketchEdges'

export interface SketchGltfStyleOptions {
  edgeColor?: string
  edgeOpacity?: number
  edgeThreshold?: number
  roughness?: number
  metalness?: number
}

interface SketchGltfStyleHandle {
  setEdgeColor: (color: string) => void
  dispose: () => void
}

const STYLE_KEY = 'sketchGltfStyleHandle'

function materialBaseColor(material: Material | Material[] | undefined): Color {
  const mat = Array.isArray(material) ? material[0] : material
  if (!mat)
    return new Color('#d4c4a8')

  if ('color' in mat && mat.color instanceof Color)
    return mat.color.clone()

  return new Color('#d4c4a8')
}

/** Приводит GLB к MeshStandardMaterial сцены и добавляет контурные рёбра. */
export function applySketchStyleToGltf(
  root: Object3D,
  options: SketchGltfStyleOptions = {},
): SketchGltfStyleHandle {
  const existing = root.userData[STYLE_KEY] as SketchGltfStyleHandle | undefined
  existing?.dispose()

  const edgeColor = options.edgeColor ?? SKETCH_EDGE_COLOR_DAY
  const edgeOpacity = options.edgeOpacity ?? 0.35
  const edgeThreshold = options.edgeThreshold ?? 30
  const roughness = options.roughness ?? 0.82
  const metalness = options.metalness ?? 0

  const meshMaterials: MeshStandardMaterial[] = []
  const edgeMaterials: LineBasicMaterial[] = []
  const edgeGeometries: EdgesGeometry[] = []

  root.traverse((child) => {
    if (!(child instanceof Mesh) || child.userData.sketchEdgesAttached)
      return

    const sourceMaterial = child.material
    const material = new MeshStandardMaterial({
      color: materialBaseColor(sourceMaterial),
      roughness,
      metalness,
    })
    meshMaterials.push(material)
    child.material = material

    const edgesGeometry = new EdgesGeometry(child.geometry, edgeThreshold)
    edgeGeometries.push(edgesGeometry)

    const lineMaterial = new LineBasicMaterial({
      color: edgeColor,
      transparent: true,
      opacity: edgeOpacity,
      depthWrite: false,
    })
    edgeMaterials.push(lineMaterial)

    const edges = new LineSegments(edgesGeometry, lineMaterial)
    edges.userData.sketchEdgesLine = true
    child.add(edges)
    child.userData.sketchEdgesAttached = true
  })

  const handle: SketchGltfStyleHandle = {
    setEdgeColor(color: string) {
      for (const material of edgeMaterials)
        material.color.set(color)
    },
    dispose() {
      disposeSketchEdgesFromMeshTree(root)

      for (const material of meshMaterials)
        material.dispose()
      for (const material of edgeMaterials)
        material.dispose()
      for (const geometry of edgeGeometries)
        geometry.dispose()

      delete root.userData[STYLE_KEY]
    },
  }

  root.userData[STYLE_KEY] = handle
  return handle
}

function disposeSketchEdgesFromMeshTree(root: Object3D) {
  root.traverse((child) => {
    if (!(child instanceof Mesh))
      return

    const toRemove = child.children.filter(
      item => item instanceof LineSegments && item.userData.sketchEdgesLine,
    )
    for (const line of toRemove)
      child.remove(line)

    delete child.userData.sketchEdgesAttached
  })
}

export function disposeSketchStyleFromGltf(root: Object3D) {
  const handle = root.userData[STYLE_KEY] as SketchGltfStyleHandle | undefined
  handle?.dispose()
}
