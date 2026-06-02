import {
  type BaseType,
  computeBom,
  CrossSection,
  JOINT_LABELS,
  JointType,
  pillarSizeOf,
} from '../constants/canopy'

export const TIMBER_PRICE_PER_CUBIC_METER = 20_000
const ROUND_TO = 100

/** Тестовые цены за единицу крепления (₽) по сечению бруса. */
export const JOINT_UNIT_PRICES: Record<CrossSection, Record<JointType, number>> = {
  [CrossSection.Square100]: {
    [JointType.ExternalCorner]: 1200,
    [JointType.IntermediateDepth]: 900,
    [JointType.PillarBase]: 500,
  },
  [CrossSection.Square150]: {
    [JointType.ExternalCorner]: 1500,
    [JointType.IntermediateDepth]: 1150,
    [JointType.PillarBase]: 650,
  },
}

export interface EstimateLine {
  label: string
  count: number
  unitPrice: number
  total: number
}

export interface CanopyEstimate {
  jointLines: EstimateLine[]
  jointsSubtotal: number
  timberLengthMeters: number
  timberVolumeCubicMeters: number
  timberSubtotal: number
  total: number
}

/** Площадь поперечного сечения бруса (м²). */
export function timberCrossSectionSqm(crossSection: CrossSection): number {
  const edge = pillarSizeOf(crossSection)
  return edge * edge
}

/** Объём бруса (м³) = суммарная длина × площадь сечения. */
export function timberVolumeCubicMeters(
  lengthMeters: number,
  crossSection: CrossSection,
): number {
  return lengthMeters * timberCrossSectionSqm(crossSection)
}

function jointUnitPrice(type: JointType, crossSection: CrossSection): number {
  return JOINT_UNIT_PRICES[crossSection][type]
}

function roundPrice(amount: number): number {
  return Math.round(amount / ROUND_TO) * ROUND_TO
}

const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

const volumeFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 3,
})

export function formatMoney(amount: number): string {
  return priceFormatter.format(amount)
}

export function formatVolume(cubicMeters: number): string {
  return `${volumeFormatter.format(cubicMeters)} м³`
}

export function computeCanopyEstimate(
  width: number,
  depth: number,
  pillarHeight: number,
  baseType: BaseType,
  crossSection: CrossSection,
): CanopyEstimate {
  const bom = computeBom(
    width,
    depth,
    pillarHeight,
    baseType,
    pillarSizeOf(crossSection),
  )

  const jointLines = (Object.values(JointType) as JointType[])
    .map((type) => {
      const count = bom.jointsByType[type] ?? 0
      if (count === 0)
        return null
      const unitPrice = jointUnitPrice(type, crossSection)
      return {
        label: JOINT_LABELS[type],
        count,
        unitPrice,
        total: count * unitPrice,
      }
    })
    .filter((line): line is EstimateLine => line !== null)

  const jointsSubtotal = jointLines.reduce((sum, line) => sum + line.total, 0)
  const timberVolumeCubicMetersValue = timberVolumeCubicMeters(
    bom.timberLengthMeters,
    crossSection,
  )
  const timberSubtotal = timberVolumeCubicMetersValue * TIMBER_PRICE_PER_CUBIC_METER

  return {
    jointLines,
    jointsSubtotal,
    timberLengthMeters: bom.timberLengthMeters,
    timberVolumeCubicMeters: timberVolumeCubicMetersValue,
    timberSubtotal,
    total: roundPrice(jointsSubtotal + timberSubtotal),
  }
}

export function formatCanopyPrice(
  width: number,
  depth: number,
  pillarHeight: number,
  baseType: BaseType,
  crossSection: CrossSection,
): string {
  return formatMoney(
    computeCanopyEstimate(width, depth, pillarHeight, baseType, crossSection).total,
  )
}
