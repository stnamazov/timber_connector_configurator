import {
  type BaseType,
  computeBom,
  CrossSection,
  JOINT_LABELS,
  JointType,
  pillarSizeOf,
} from '../constants/canopy'
import { FURNITURE_LAYOUT_META, FurnitureLayout } from '../constants/furniture'
import { GARLAND_CATALOG_IMAGE, GARLAND_PRICE_PER_METER } from '../constants/garland'
import { GARLAND_LAYOUT_LABELS, GarlandLayout, isMarketplaceGarlandLayout } from '../constants/lighting'
import { computeCanopyGarlandTotalLength } from './computeGarlandCurve'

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

export const JOINT_CATALOG_IMAGES: Record<JointType, string> = {
  [JointType.ExternalCorner]: '/assets/quiz/timber-100.svg',
  [JointType.IntermediateDepth]: '/assets/quiz/timber-150.svg',
  [JointType.PillarBase]: '/assets/quiz/base-slab.svg',
}

/** Ссылки на маркетплейсы по умолчанию для коннекторов. */
export const JOINT_DEFAULT_MARKETPLACE_LINKS: Record<JointType, { ozon?: string, wildberries?: string }> = {
  [JointType.ExternalCorner]: {
    ozon: 'https://www.ozon.ru/search/?text=коннектор+внешний+угол+брус',
    wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=коннектор+угол+брус',
  },
  [JointType.IntermediateDepth]: {
    ozon: 'https://www.ozon.ru/search/?text=коннектор+промежуточный+брус',
    wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=коннектор+промежуточный+брус',
  },
  [JointType.PillarBase]: {
    ozon: 'https://www.ozon.ru/search/?text=коннектор+основание+стойки+брус',
    wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=коннектор+основание+стойки',
  },
}

export const TIMBER_CATALOG_IMAGES: Record<CrossSection, string> = {
  [CrossSection.Square100]: '/assets/quiz/timber-100.svg',
  [CrossSection.Square150]: '/assets/quiz/timber-150.svg',
}

export interface MarketplaceLinks {
  ozon?: string
  wildberries?: string
}

export type PurchaseQuantityUnit = 'шт' | 'м' | 'м³'

export interface PurchaseLineItem {
  id: string
  label: string
  image?: string
  quantity: number
  quantityUnit: PurchaseQuantityUnit
  unitPrice: number
  total: number
  links?: MarketplaceLinks
}

export interface CanopyEstimate {
  lines: PurchaseLineItem[]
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

const lengthFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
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

export function formatPurchaseQuantity(quantity: number, unit: PurchaseQuantityUnit): string {
  if (unit === 'шт')
    return `${quantity} шт`
  if (unit === 'м')
    return `${lengthFormatter.format(quantity)} м`
  return formatVolume(quantity)
}

function isGarlandPurchaseLayout(layout: GarlandLayout): boolean {
  return layout !== GarlandLayout.None && !isMarketplaceGarlandLayout(layout)
}

export function computeCanopyEstimate(
  width: number,
  depth: number,
  pillarHeight: number,
  baseType: BaseType,
  crossSection: CrossSection,
  garlandLayout: GarlandLayout = GarlandLayout.None,
  furnitureLayout: FurnitureLayout = FurnitureLayout.None,
): CanopyEstimate {
  const bom = computeBom(
    width,
    depth,
    pillarHeight,
    baseType,
    pillarSizeOf(crossSection),
  )

  const lines: PurchaseLineItem[] = []

  for (const type of Object.values(JointType) as JointType[]) {
    const count = bom.jointsByType[type] ?? 0
    if (count === 0)
      continue

    const unitPrice = jointUnitPrice(type, crossSection)
    lines.push({
      id: `joint-${type}`,
      label: JOINT_LABELS[type],
      image: JOINT_CATALOG_IMAGES[type],
      quantity: count,
      quantityUnit: 'шт',
      unitPrice,
      total: count * unitPrice,
      links: { ...JOINT_DEFAULT_MARKETPLACE_LINKS[type] },
    })
  }

  const timberVolume = timberVolumeCubicMeters(bom.timberLengthMeters, crossSection)
  lines.push({
    id: 'timber',
    label: `Брус ${crossSection === CrossSection.Square100 ? '10×10 см' : '15×15 см'}`,
    image: TIMBER_CATALOG_IMAGES[crossSection],
    quantity: timberVolume,
    quantityUnit: 'м³',
    unitPrice: TIMBER_PRICE_PER_CUBIC_METER,
    total: timberVolume * TIMBER_PRICE_PER_CUBIC_METER,
  })

  if (isGarlandPurchaseLayout(garlandLayout)) {
    const garlandLength = computeCanopyGarlandTotalLength(
      width,
      depth,
      pillarHeight,
      pillarSizeOf(crossSection),
      garlandLayout,
    )

    if (garlandLength > 0) {
      lines.push({
        id: `garland-${garlandLayout}`,
        label: `Гирлянда — ${GARLAND_LAYOUT_LABELS[garlandLayout]}`,
        image: GARLAND_CATALOG_IMAGE,
        quantity: garlandLength,
        quantityUnit: 'м',
        unitPrice: GARLAND_PRICE_PER_METER,
        total: garlandLength * GARLAND_PRICE_PER_METER,
      })
    }
  }

  if (furnitureLayout !== FurnitureLayout.None) {
    const meta = FURNITURE_LAYOUT_META[furnitureLayout]
    if (meta.unitPrice != null) {
      lines.push({
        id: `furniture-${furnitureLayout}`,
        label: meta.label,
        image: meta.image,
        quantity: 1,
        quantityUnit: 'шт',
        unitPrice: meta.unitPrice,
        total: meta.unitPrice,
        links: {
          ozon: meta.ozonUrl,
          wildberries: meta.wildberriesUrl,
        },
      })
    }
  }

  const subtotal = lines.reduce((sum, line) => sum + line.total, 0)

  return {
    lines,
    total: roundPrice(subtotal),
  }
}

export function formatCanopyPrice(
  width: number,
  depth: number,
  pillarHeight: number,
  baseType: BaseType,
  crossSection: CrossSection,
  garlandLayout: GarlandLayout = GarlandLayout.None,
  furnitureLayout: FurnitureLayout = FurnitureLayout.None,
): string {
  return formatMoney(
    computeCanopyEstimate(
      width,
      depth,
      pillarHeight,
      baseType,
      crossSection,
      garlandLayout,
      furnitureLayout,
    ).total,
  )
}
