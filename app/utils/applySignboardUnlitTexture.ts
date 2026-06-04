import {
  BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from 'three'

const textureLoader = new TextureLoader()
const textureCache = new Map<string, Texture>()

export type SignboardTextureFit = 'contain' | 'stretch'

export interface SignboardTextureOptions {
  fit?: SignboardTextureFit
  rotationDeg?: number
}

function getTexture(path: string): Texture {
  let texture = textureCache.get(path)
  if (!texture) {
    texture = textureLoader.load(path)
    texture.colorSpace = SRGBColorSpace
    textureCache.set(path, texture)
  }
  return texture
}

function textureAspect(texture: Texture): number {
  const image = texture.image as { width?: number, height?: number } | undefined
  if (image?.width && image?.height)
    return image.width / image.height
  return 1
}

/** UV на плоских гранях ±X: проекция Y/Z с fit «contain» или «stretch». */
function fitPlanarFaceUvs(
  mesh: Mesh,
  textureAspect: number,
  options: SignboardTextureOptions = {},
  faceThickness = 0.001,
): void {
  const fit = options.fit ?? 'contain'
  const textureRotationDeg = options.rotationDeg ?? 90

  const geometry = mesh.geometry.clone()
  mesh.geometry = geometry

  const position = geometry.attributes.position!
  const uv = new Float32Array(position.count * 2)

  const xValues: number[] = []
  for (let i = 0; i < position.count; i++)
    xValues.push(position.getX(i))

  const maxAbsX = Math.max(...xValues.map(x => Math.abs(x)))
  const faceX = maxAbsX

  let yMin = Infinity
  let yMax = -Infinity
  let zMin = Infinity
  let zMax = -Infinity

  const useAllVertices = fit === 'stretch'

  for (let i = 0; i < position.count; i++) {
    if (!useAllVertices && Math.abs(Math.abs(position.getX(i)) - faceX) > faceThickness)
      continue

    yMin = Math.min(yMin, position.getY(i))
    yMax = Math.max(yMax, position.getY(i))
    zMin = Math.min(zMin, position.getZ(i))
    zMax = Math.max(zMax, position.getZ(i))
  }

  const faceWidth = yMax - yMin
  const faceHeight = zMax - zMin
  if (faceWidth <= 0 || faceHeight <= 0)
    return

  const faceAspect = faceWidth / faceHeight
  const effectiveAspect = textureRotationDeg % 180 === 90
    ? 1 / textureAspect
    : textureAspect

  let uScale = 1
  let vScale = 1
  let uOffset = 0
  let vOffset = 0

  if (fit === 'contain') {
    if (effectiveAspect > faceAspect) {
      vScale = faceAspect / effectiveAspect
      vOffset = (1 - vScale) / 2
    }
    else {
      uScale = effectiveAspect / faceAspect
      uOffset = (1 - uScale) / 2
    }
  }

  const rotate90Cw = textureRotationDeg % 360 === 90
    || textureRotationDeg % 360 === -270

  for (let i = 0; i < position.count; i++) {
    if (!useAllVertices && Math.abs(Math.abs(position.getX(i)) - faceX) > faceThickness) {
      uv[i * 2] = 0
      uv[i * 2 + 1] = 0
      continue
    }

    const uNorm = (position.getY(i) - yMin) / faceWidth
    const vNorm = (position.getZ(i) - zMin) / faceHeight

    let u = uOffset + uNorm * uScale
    let v = vOffset + vNorm * vScale

    if (rotate90Cw) {
      const rotatedU = 1 - v
      const rotatedV = u
      u = rotatedU
      v = rotatedV
    }

    if (position.getX(i) < 0)
      u = 1 - u

    uv[i * 2] = u
    uv[i * 2 + 1] = v
  }

  geometry.setAttribute('uv', new BufferAttribute(uv, 2))
}

/** MeshBasicMaterial с текстурой на mesh вывески. */
export function applySignboardUnlitTexture(
  mesh: Mesh,
  texturePath: string,
  options: SignboardTextureOptions = {},
): MeshBasicMaterial {
  const texture = getTexture(texturePath)

  const applyUvs = () => fitPlanarFaceUvs(mesh, textureAspect(texture), options)

  const image = texture.image as HTMLImageElement | undefined
  if (image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0)
    applyUvs()
  else if (image instanceof HTMLImageElement)
    image.addEventListener('load', applyUvs, { once: true })
  else
    applyUvs()

  return new MeshBasicMaterial({
    map: texture,
    toneMapped: false,
  })
}

/** Простой белый материал основания вывески — реагирует на свет сцены. */
export function applySignboardBaseMaterial(
  mesh: Mesh,
  color = '#ffffff',
): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color,
    roughness: 0.7,
    metalness: 0,
  })
  mesh.material = material
  return material
}
