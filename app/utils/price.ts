import {
  type BaseType,
  computeBom,
  CrossSection,
  JointType,
  pillarSizeOf,
} from '../constants/canopy'
import {
  CROSS_SECTION_CATALOG,
  FURNITURE_CATALOG,
  GARLAND_LAYOUT_CATALOG,
  jointUnitPrice,
  JOINT_CATALOG,
  TIMBER_PRICE_PER_CUBIC_METER,
} from '../constants/catalog'
import { FurnitureLayout } from '../constants/furniture'
import { GarlandLayout, isMarketplaceGarlandLayout } from '../constants/lighting'
import { computeCanopyGarlandTotalLength } from './computeGarlandCurve'

const ROUND_TO = 100

export type { MarketplaceLinks } from '../constants/catalog'

export type PurchaseQuantityUnit = 'шт' | 'м' | 'м³'

export interface PurchaseLineItem {
  id: string
  label: string
  image?: string
  quantity: number
  quantityUnit: PurchaseQuantityUnit
  unitPrice: number
  total: number
  links?: import('../constants/catalog').MarketplaceLinks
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
  furnitureLayouts: FurnitureLayout[] = [],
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

    const catalogItem = JOINT_CATALOG[type]
    const unitPrice = jointUnitPrice(type, crossSection)
    lines.push({
      id: `joint-${type}`,
      label: catalogItem.label,
      image: catalogItem.image,
      quantity: count,
      quantityUnit: 'шт',
      unitPrice,
      total: count * unitPrice,
      links: { ...catalogItem.links },
    })
  }

  const timberVolume = timberVolumeCubicMeters(bom.timberLengthMeters, crossSection)
  const timberCatalog = CROSS_SECTION_CATALOG[crossSection]
  lines.push({
    id: 'timber',
    label: `Брус ${timberCatalog.label}`,
    image: timberCatalog.image,
    quantity: timberVolume,
    quantityUnit: 'м³',
    unitPrice: TIMBER_PRICE_PER_CUBIC_METER,
    total: timberVolume * TIMBER_PRICE_PER_CUBIC_METER,
  })

  if (isGarlandPurchaseLayout(garlandLayout)) {
    const garlandCatalog = GARLAND_LAYOUT_CATALOG[garlandLayout]
    const garlandLength = computeCanopyGarlandTotalLength(
      width,
      depth,
      pillarHeight,
      pillarSizeOf(crossSection),
      garlandLayout,
    )

    if (garlandLength > 0 && garlandCatalog.pricePerMeter != null) {
      lines.push({
        id: `garland-${garlandLayout}`,
        label: `Гирлянда — ${garlandCatalog.label}`,
        image: garlandCatalog.image,
        quantity: garlandLength,
        quantityUnit: 'м',
        unitPrice: garlandCatalog.pricePerMeter,
        total: garlandLength * garlandCatalog.pricePerMeter,
      })
    }
  }

  for (const furnitureLayout of furnitureLayouts) {
    if (furnitureLayout === FurnitureLayout.None)
      continue

    const catalogItem = FURNITURE_CATALOG[furnitureLayout]
    if (catalogItem.unitPrice != null) {
      lines.push({
        id: `furniture-${furnitureLayout}`,
        label: catalogItem.label,
        image: catalogItem.image,
        quantity: 1,
        quantityUnit: 'шт',
        unitPrice: catalogItem.unitPrice,
        total: catalogItem.unitPrice,
        links: catalogItem.links ? { ...catalogItem.links } : undefined,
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
  furnitureLayouts: FurnitureLayout[] = [],
): string {
  return formatMoney(
    computeCanopyEstimate(
      width,
      depth,
      pillarHeight,
      baseType,
      crossSection,
      garlandLayout,
      furnitureLayouts,
    ).total,
  )
}

// Re-export для обратной совместимости
export { TIMBER_PRICE_PER_CUBIC_METER } from '../constants/catalog'
