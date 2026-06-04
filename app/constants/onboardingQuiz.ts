import { BaseType, CrossSection, FOUNDATION_HEIGHT } from './canopy'
import type { CanopyConfig } from './canopyConfig'
import { ORBIT_TARGET } from './camera'

export type QuizConfigKey = 'baseType' | 'crossSection'

/** Настройки камеры для шага квиза. */
export interface QuizStepCamera {
  /** Точка, на которую смотрит камера. Может зависеть от текущего конфига. */
  target: (config: CanopyConfig) => [number, number, number]
  /** Расстояние камеры до target (м). Без значения — текущее расстояние сохраняется. */
  distance?: number
}

export interface QuizStepOption {
  id: string
  title: string
  subtitle: string
  image: string
  value: CanopyConfig[QuizConfigKey]
}

export interface QuizStep {
  id: QuizConfigKey
  configKey: QuizConfigKey
  question: string
  options: QuizStepOption[]
  camera: QuizStepCamera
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

export const ONBOARDING_QUIZ_STEPS: QuizStep[] = [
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
  config: Pick<CanopyConfig, QuizConfigKey>,
): string | null {
  const current = config[step.configKey]
  return step.options.find(option => option.value === current)?.id ?? null
}

export function applyQuizOption(
  config: CanopyConfig,
  step: QuizStep,
  option: QuizStepOption,
): void {
  config[step.configKey] = option.value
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

  return {
    target: step.camera.target(config),
    distance: step.camera.distance,
  }
}
