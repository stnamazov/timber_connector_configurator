import {
  DEFAULT_ORBIT_AZIMUTH,
  ORBIT_POLAR_ANGLE,
} from '../constants/camera'

export const ORBIT_CAMERA_ANIMATION_MS = 850

export interface OrbitViewOptions {
  target: [number, number, number]
  position?: [number, number, number]
  distance?: number
  azimuth?: number
  polar?: number
  /** 0 — мгновенно, без анимации. */
  duration?: number
}

interface OrbitViewState {
  target: [number, number, number]
  position: [number, number, number]
}

interface OrbitAnimation {
  from: OrbitViewState
  to: OrbitViewState
  startTime: number
  duration: number
}

let activeAnimation: OrbitAnimation | null = null

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function lerp3(
  from: [number, number, number],
  to: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
  ]
}

export function computeOrbitCameraPosition(
  target: [number, number, number],
  distance: number,
  azimuth: number,
  polar = ORBIT_POLAR_ANGLE,
): [number, number, number] {
  const [tx, ty, tz] = target
  const sinPhi = Math.sin(polar)
  return [
    tx + distance * sinPhi * Math.sin(azimuth),
    ty + distance * Math.cos(polar),
    tz + distance * sinPhi * Math.cos(azimuth),
  ]
}

export function getOrbitDistance(controls: any): number {
  if (!controls?.object || !controls?.target)
    return 0

  const camera = controls.object.position
  const target = controls.target
  return Math.hypot(
    camera.x - target.x,
    camera.y - target.y,
    camera.z - target.z,
  )
}

export function setOrbitDistance(controls: any, distance: number) {
  if (!controls?.object || !controls?.target)
    return

  const target: [number, number, number] = [
    controls.target.x,
    controls.target.y,
    controls.target.z,
  ]
  const azimuth = typeof controls.getAzimuthalAngle === 'function'
    ? controls.getAzimuthalAngle()
    : DEFAULT_ORBIT_AZIMUTH
  const polar = typeof controls.getPolarAngle === 'function'
    ? controls.getPolarAngle()
    : ORBIT_POLAR_ANGLE

  const position = computeOrbitCameraPosition(target, distance, azimuth, polar)
  controls.object.position.set(...position)

  if (typeof controls.update === 'function')
    controls.update()
}

function resolveOrbitView(
  controls: any,
  options: OrbitViewOptions,
): OrbitViewState | null {
  if (!controls?.object)
    return null

  const polar = options.polar ?? ORBIT_POLAR_ANGLE
  const azimuth = options.azimuth
    ?? (typeof controls.getAzimuthalAngle === 'function' ? controls.getAzimuthalAngle() : DEFAULT_ORBIT_AZIMUTH)

  let position = options.position
  if (!position && options.distance != null)
    position = computeOrbitCameraPosition(options.target, options.distance, azimuth, polar)

  if (!position) {
    const camera = controls.object.position
    const target = controls.target
    const distance = Math.hypot(
      camera.x - target.x,
      camera.y - target.y,
      camera.z - target.z,
    )
    position = computeOrbitCameraPosition(options.target, distance, azimuth, polar)
  }

  return {
    target: [...options.target],
    position,
  }
}

function applyOrbitViewInstant(controls: any, view: OrbitViewState, options: OrbitViewOptions) {
  controls.target.set(...view.target)
  controls.object.position.set(...view.position)

  if (typeof controls.setAzimuthalAngle === 'function' && options.azimuth != null)
    controls.setAzimuthalAngle(options.azimuth)
  if (typeof controls.setPolarAngle === 'function' && options.polar != null)
    controls.setPolarAngle(options.polar)
  if (typeof controls.update === 'function')
    controls.update()
  if (typeof controls.saveState === 'function')
    controls.saveState()
}

export function cancelOrbitAnimation() {
  activeAnimation = null
}

export function isOrbitAnimating() {
  return activeAnimation != null
}

export function animateOrbitView(controls: any, options: OrbitViewOptions): boolean {
  const view = resolveOrbitView(controls, options)
  if (!view)
    return false

  const duration = options.duration ?? ORBIT_CAMERA_ANIMATION_MS
  if (duration <= 0) {
    applyOrbitViewInstant(controls, view, options)
    return true
  }

  activeAnimation = {
    from: {
      target: [controls.target.x, controls.target.y, controls.target.z],
      position: [controls.object.position.x, controls.object.position.y, controls.object.position.z],
    },
    to: view,
    startTime: performance.now(),
    duration,
  }

  return true
}

export function tickOrbitAnimation(controls: any): boolean {
  if (!activeAnimation || !controls?.object)
    return false

  const elapsed = performance.now() - activeAnimation.startTime
  const progress = easeInOutCubic(Math.min(1, elapsed / activeAnimation.duration))
  const target = lerp3(activeAnimation.from.target, activeAnimation.to.target, progress)
  const position = lerp3(activeAnimation.from.position, activeAnimation.to.position, progress)

  controls.target.set(...target)
  controls.object.position.set(...position)

  if (typeof controls.update === 'function')
    controls.update()

  if (progress >= 1) {
    activeAnimation = null
    if (typeof controls.saveState === 'function')
      controls.saveState()
  }

  return activeAnimation != null
}

let cancelListenerAttached = false

/** Прерываем программную анимацию, если пользователь начал крутить камеру. */
export function attachOrbitAnimationCancel(controls: any) {
  if (cancelListenerAttached || typeof controls?.addEventListener !== 'function')
    return

  controls.addEventListener('start', () => cancelOrbitAnimation())
  cancelListenerAttached = true
}
