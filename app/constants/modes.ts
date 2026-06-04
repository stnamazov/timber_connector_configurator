import {
  DEFAULT_ORBIT_AZIMUTH,
  ORBIT_MAX_DISTANCE,
  ORBIT_MIN_DISTANCE,
  ORBIT_POLAR_ANGLE,
  ORBIT_TARGET,
  CAMERA_POSITION,
} from './camera'

export type AppMode = 'overview' | 'foundation' | 'lighting' | 'furniture'

export type FoundationTab = 'dimensions' | 'base' | 'timber' | 'construction'

export interface ModeDefinition {
  id: AppMode
  label: string
  tabs?: { id: FoundationTab, label: string }[]
}

export const APP_MODES: ModeDefinition[] = [
  { id: 'overview', label: 'Обзор' },
  {
    id: 'foundation',
    label: 'Основа',
    tabs: [
      { id: 'dimensions', label: 'Размеры' },
      { id: 'base', label: 'Основание' },
      { id: 'timber', label: 'Брус' },
      { id: 'construction', label: 'Конструкция' },
    ],
  },
  { id: 'lighting', label: 'Освещение' },
  { id: 'furniture', label: 'Мебель и др' },
]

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
    target: [...ORBIT_TARGET],
    azimuth: FOUNDATION_AZIMUTH,
    polar: ORBIT_POLAR_ANGLE,
    position: orbitPosition(ORBIT_TARGET, FOUNDATION_DISTANCE, FOUNDATION_AZIMUTH, ORBIT_POLAR_ANGLE),
  },
  lighting: {
    enableRotate: true,
    enableZoom: true,
    minDistance: ORBIT_MIN_DISTANCE,
    maxDistance: ORBIT_MAX_DISTANCE,
    target: [...ORBIT_TARGET],
    azimuth: DEFAULT_ORBIT_AZIMUTH,
    polar: ORBIT_POLAR_ANGLE,
    position: [...CAMERA_POSITION],
  },
  furniture: {
    enableRotate: true,
    enableZoom: true,
    minDistance: ORBIT_MIN_DISTANCE,
    maxDistance: ORBIT_MAX_DISTANCE,
    target: [...ORBIT_TARGET],
    azimuth: DEFAULT_ORBIT_AZIMUTH,
    polar: ORBIT_POLAR_ANGLE,
    position: [...CAMERA_POSITION],
  },
}
