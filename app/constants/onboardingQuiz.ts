import { BaseType, CrossSection, FOUNDATION_HEIGHT } from './canopy'
import type { CanopyConfig, CanopyDimensions } from './canopyConfig'
import { ORBIT_TARGET } from './camera'

export type QuizConfigKey = 'dimensions' | 'baseType' | 'crossSection'

/** Предустановленные размеры для шага квиза (ширина × глубина × высота, м). */
export const QUIZ_DIMENSION_PRESETS: CanopyDimensions[] = [
  { width: 3, depth: 3, height: 3 },
  { width: 3, depth: 4, height: 3 },
  { width: 3, depth: 5, height: 3 },
]

/** Настройки камеры для шага квиза. */
export interface QuizStepCamera {
  /** Точка, на которую смотрит камера. Может зависеть от текущего конфига. */
  target: (config: CanopyConfig) => [number, number, number]
  /** Расстояние камеры до target (м). Без значения — текущее расстояние сохраняется. */
  distance?: number | ((config: CanopyConfig) => number)
}

export interface QuizStepOption {
  id: string
  title: string
  subtitle: string
  image: string
  value: CanopyConfig[QuizConfigKey] | CanopyDimensions
}

export interface QuizStep {
  id: QuizConfigKey
  configKey: QuizConfigKey
  question: string
  /** Подсказка под вопросом. */
  hint?: string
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
    camera: {
      target: dimensionsQuizTarget,
      distance: dimensionsQuizDistance,
    },
    options: [
      {
        id: '3x3',
        title: '3 × 3 м',
        subtitle: 'Высота 3 м — компактная беседка',
        image: '/assets/quiz/size-3x3.svg',
        value: QUIZ_DIMENSION_PRESETS[0]!,
      },
      {
        id: '3x4',
        title: '3 × 4 м',
        subtitle: 'Высота 3 м — средний формат',
        image: '/assets/quiz/size-3x4.svg',
        value: QUIZ_DIMENSION_PRESETS[1]!,
      },
      {
        id: '3x5',
        title: '3 × 5 м',
        subtitle: 'Высота 3 м — просторный навес',
        image: '/assets/quiz/size-3x5.svg',
        value: QUIZ_DIMENSION_PRESETS[2]!,
      },
    ],
  },
  {
    id: 'baseType',
    configKey: 'baseType',
    question: 'Какое основание?',
    camera: {
      target: foundationQuizTarget,
      distance: 10,
    },
    options: [
      {
        id: 'perimeter',
        title: 'Без основания',
        subtitle: 'Брус по периметру',
        image: '/assets/quiz/base-perimeter.svg',
        value: BaseType.Perimeter,
      },
      {
        id: 'slab',
        title: 'Крепление к основанию',
        subtitle: 'Фундамент, винтовые сваи',
        image: '/assets/quiz/base-slab.svg',
        value: BaseType.Slab,
      },
    ],
  },
  {
    id: 'crossSection',
    configKey: 'crossSection',
    question: 'Какое сечение бруса?',
    camera: {
      target: timberQuizTarget,
      distance: 11,
    },
    options: [
      {
        id: '100',
        title: '10 × 10 см',
        subtitle: 'Универсально и бюджетно',
        image: '/assets/quiz/timber-100.svg',
        value: CrossSection.Square100,
      },
      {
        id: '150',
        title: '15 × 15 см',
        subtitle: 'Смотрится основательно, чуть дороже',
        image: '/assets/quiz/timber-150.svg',
        value: CrossSection.Square150,
      },
    ],
  },
]

export const QUIZ_IMAGE_URLS = ONBOARDING_QUIZ_STEPS.flatMap(step =>
  step.options.map(option => option.image),
)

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
