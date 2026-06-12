import { BaseType, CrossSection, FOUNDATION_HEIGHT } from './canopy'
import {
  BASE_TYPE_CATALOG,
  CROSS_SECTION_CATALOG,
  DIMENSION_PRESET_CATALOG,
  QUIZ_CATALOG_IMAGE_URLS,
} from './catalog'
import type { CanopyConfig, CanopyDimensions } from './canopyConfig'
import { ORBIT_TARGET } from './camera'

export type QuizConfigKey = 'dimensions' | 'baseType' | 'crossSection'

/** Настройки камеры для шага квиза. */
export interface QuizStepCamera {
  /** Точка, на которую смотрит камера. Может зависеть от текущего конфига. */
  target: (config: CanopyConfig) => [number, number, number]
  /** Расстояние камеры до target (м). Без значения — текущее расстояние сохраняется. */
  distance?: number | ((config: CanopyConfig) => number)
}

export type QuizStepLayout = 'list-with-image' | 'grid-text'

export interface QuizStepOption {
  id: string
  title: string
  subtitle: string
  image?: string
  value: CanopyConfig[QuizConfigKey] | CanopyDimensions
}

export interface QuizStep {
  id: QuizConfigKey
  configKey: QuizConfigKey
  question: string
  /** Подсказка под вопросом. */
  hint?: string
  /** Раскладка вариантов ответа. */
  layout?: QuizStepLayout
  options: QuizStepOption[]
  camera: QuizStepCamera
}

function dimensionsMatch(a: CanopyDimensions, b: CanopyDimensions): boolean {
  return a.width === b.width && a.depth === b.depth && a.height === b.height
}

function foundationQuizTarget(config: CanopyConfig): [number, number, number] {
  const y = config.baseType === BaseType.Slab
    ? FOUNDATION_HEIGHT / 2
    : FOUNDATION_HEIGHT * 0.4
  return [0, y, 0]
}

function timberQuizTarget(config: CanopyConfig): [number, number, number] {
  return [0, config.dimensions.height * 0.42, 0]
}

function dimensionsQuizTarget(config: CanopyConfig): [number, number, number] {
  return [0, config.dimensions.height * 0.35, 0]
}

function dimensionsQuizDistance(config: CanopyConfig): number {
  const span = Math.max(config.dimensions.width, config.dimensions.depth)
  return span * 2.4 + 5
}

export const ONBOARDING_QUIZ_STEPS: QuizStep[] = [
  {
    id: 'dimensions',
    configKey: 'dimensions',
    question: 'Какой размер конструкции?',
    hint: 'Точные размеры можно изменить позже в редакторе.',
    layout: 'grid-text',
    camera: {
      target: dimensionsQuizTarget,
      distance: dimensionsQuizDistance,
    },
    options: DIMENSION_PRESET_CATALOG.map(preset => ({
      id: preset.id,
      title: preset.label,
      subtitle: preset.subtitle,
      value: preset.dimensions,
    })),
  },
  {
    id: 'baseType',
    configKey: 'baseType',
    question: 'Какое основание?',
    camera: {
      target: foundationQuizTarget,
      distance: 10,
    },
    options: (Object.values(BaseType) as BaseType[]).map(type => ({
      id: type,
      title: BASE_TYPE_CATALOG[type].label,
      subtitle: BASE_TYPE_CATALOG[type].subtitle,
      image: BASE_TYPE_CATALOG[type].image,
      value: type,
    })),
  },
  {
    id: 'crossSection',
    configKey: 'crossSection',
    question: 'Какое сечение бруса?',
    camera: {
      target: timberQuizTarget,
      distance: 11,
    },
    options: (Object.values(CrossSection) as CrossSection[]).map(section => ({
      id: section,
      title: CROSS_SECTION_CATALOG[section].label,
      subtitle: CROSS_SECTION_CATALOG[section].subtitle,
      image: CROSS_SECTION_CATALOG[section].image,
      value: section,
    })),
  },
]

export const QUIZ_IMAGE_URLS = QUIZ_CATALOG_IMAGE_URLS

export function getQuizSelectionId(
  step: QuizStep,
  config: CanopyConfig,
): string | null {
  if (step.configKey === 'dimensions') {
    return step.options.find((option) => {
      const preset = option.value as CanopyDimensions
      return dimensionsMatch(config.dimensions, preset)
    })?.id ?? null
  }

  const current = config[step.configKey]
  return step.options.find(option => option.value === current)?.id ?? null
}

export function applyQuizOption(
  config: CanopyConfig,
  step: QuizStep,
  option: QuizStepOption,
): void {
  if (step.configKey === 'dimensions') {
    const preset = option.value as CanopyDimensions
    config.dimensions.width = preset.width
    config.dimensions.height = preset.height
    config.dimensions.depth = preset.depth
    return
  }

  config[step.configKey] = option.value as CanopyConfig[typeof step.configKey]
}

export function resolveQuizStepCamera(
  stepIndex: number,
  config: CanopyConfig,
): { target: [number, number, number], distance?: number } {
  const step = ONBOARDING_QUIZ_STEPS[stepIndex]
  if (!step) {
    return {
      target: [...ORBIT_TARGET],
    }
  }

  const { distance } = step.camera

  return {
    target: step.camera.target(config),
    distance: typeof distance === 'function' ? distance(config) : distance,
  }
}
