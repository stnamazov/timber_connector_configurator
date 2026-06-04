import {
  CAMERA_POSITION,
  DEFAULT_ORBIT_AZIMUTH,
  EDITOR_ORBIT_TARGET,
  ORBIT_MAX_DISTANCE,
  ORBIT_MIN_DISTANCE,
  ORBIT_POLAR_ANGLE,
  ORBIT_TARGET,
} from './camera'

export type AppMode = 'overview' | 'foundation' | 'lighting' | 'furniture'

/** Верхний переключатель редактора. */
export type MainView = 'overview' | 'editing' | 'equipment'

export type FoundationTab = 'dimensions' | 'base' | 'timber' | 'color' | 'construction'

export type EquipmentTab = 'lighting' | 'furniture'

export const MAIN_VIEWS: { id: MainView, label: string }[] = [
  { id: 'overview', label: 'Обзор' },
  { id: 'editing', label: 'Редактирование' },
  { id: 'equipment', label: 'Комплектация' },
]

export const EDITING_TABS: { id: FoundationTab, label: string }[] = [
  { id: 'dimensions', label: 'Размеры' },
  { id: 'base', label: 'Основание' },
  { id: 'timber', label: 'Брус' },
  { id: 'color', label: 'Цвет' },
  { id: 'construction', label: 'Конструкция' },
]

export const EQUIPMENT_TABS: { id: EquipmentTab, label: string }[] = [
  { id: 'lighting', label: 'Освещение' },
  { id: 'furniture', label: 'Мебель' },
]

export function mainViewFromAppMode(mode: AppMode): MainView {
  if (mode === 'overview')
    return 'overview'
  if (mode === 'foundation')
    return 'editing'
  return 'equipment'
}

export function appModeFromMainView(
  view: MainView,
  equipmentTab: EquipmentTab,
): AppMode {
  if (view === 'overview')
    return 'overview'
  if (view === 'editing')
    return 'foundation'
  return equipmentTab
}

export interface ModeCameraSettings {
  enableRotate: boolean
  enableZoom: boolean
  minDistance: number
  maxDistance: number
  position: [number, number, number]
  target: [number, number, number]
  azimuth: number
  polar: number
}

const FOUNDATION_DISTANCE = 14
const FOUNDATION_AZIMUTH = Math.PI / 4

function orbitPosition(
  target: [number, number, number],
  radius: number,
  azimuth: number,
  polar: number,
): [number, number, number] {
  const [tx, ty, tz] = target
  const sinPhi = Math.sin(polar)
  return [
    tx + radius * sinPhi * Math.sin(azimuth),
    ty + radius * Math.cos(polar),
    tz + radius * sinPhi * Math.cos(azimuth),
  ]
}

const EDITOR_CAMERA_RADIUS = Math.hypot(
  CAMERA_POSITION[0] - ORBIT_TARGET[0],
  CAMERA_POSITION[1] - ORBIT_TARGET[1],
  CAMERA_POSITION[2] - ORBIT_TARGET[2],
)

/** Высота камеры на вкладке «Освещение» (смотрит снизу вверх). */
const LIGHTING_CAMERA_HEIGHT = 1

const LIGHTING_CAMERA_HORIZONTAL = Math.hypot(
  CAMERA_POSITION[0] - ORBIT_TARGET[0],
  CAMERA_POSITION[2] - ORBIT_TARGET[2],
)

function polarFromOrbitView(
  target: [number, number, number],
  position: [number, number, number],
): number {
  const dy = position[1] - target[1]
  const distance = Math.hypot(
    position[0] - target[0],
    dy,
    position[2] - target[2],
  )
  return Math.acos(Math.max(-1, Math.min(1, dy / distance)))
}

export function lightingModeCameraView(constructionHeight: number): Pick<
  ModeCameraSettings,
  'target' | 'position' | 'azimuth' | 'polar'
> {
  const target: [number, number, number] = [0, Math.max(1, constructionHeight - 1), 0]
  const azimuth = DEFAULT_ORBIT_AZIMUTH
  const position: [number, number, number] = [
    target[0] + LIGHTING_CAMERA_HORIZONTAL * Math.sin(azimuth),
    LIGHTING_CAMERA_HEIGHT,
    target[2] + LIGHTING_CAMERA_HORIZONTAL * Math.cos(azimuth),
  ]

  return {
    target,
    position,
    azimuth,
    polar: polarFromOrbitView(target, position),
  }
}

export const MODE_CAMERA: Record<AppMode, ModeCameraSettings> = {
  overview: {
    enableRotate: true,
    enableZoom: true,
    minDistance: ORBIT_MIN_DISTANCE,
    maxDistance: ORBIT_MAX_DISTANCE,
    target: [...ORBIT_TARGET],
    azimuth: DEFAULT_ORBIT_AZIMUTH,
    polar: ORBIT_POLAR_ANGLE,
    position: [...CAMERA_POSITION],
  },
  foundation: {
    enableRotate: false,
    enableZoom: false,
    minDistance: FOUNDATION_DISTANCE,
    maxDistance: FOUNDATION_DISTANCE,
    target: [...EDITOR_ORBIT_TARGET],
    azimuth: FOUNDATION_AZIMUTH,
    polar: ORBIT_POLAR_ANGLE,
    position: orbitPosition(EDITOR_ORBIT_TARGET, FOUNDATION_DISTANCE, FOUNDATION_AZIMUTH, ORBIT_POLAR_ANGLE),
  },
  lighting: {
    enableRotate: true,
    enableZoom: true,
    minDistance: ORBIT_MIN_DISTANCE,
    maxDistance: ORBIT_MAX_DISTANCE,
    ...lightingModeCameraView(2.5),
  },
  furniture: {
    enableRotate: true,
    enableZoom: true,
    minDistance: ORBIT_MIN_DISTANCE,
    maxDistance: ORBIT_MAX_DISTANCE,
    target: [...EDITOR_ORBIT_TARGET],
    azimuth: DEFAULT_ORBIT_AZIMUTH,
    polar: ORBIT_POLAR_ANGLE,
    position: orbitPosition(EDITOR_ORBIT_TARGET, EDITOR_CAMERA_RADIUS, DEFAULT_ORBIT_AZIMUTH, ORBIT_POLAR_ANGLE),
  },
}
