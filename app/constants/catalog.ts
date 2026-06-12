import type { CanopyDimensions } from './canopyConfig'
import { BaseType, CrossSection, JointType } from './canopy'
import { FurnitureLayout, GarlandLayout } from './layouts'

/** Ссылки на маркетплейсы для позиции сметы. */
export interface MarketplaceLinks {
  ozon?: string
  wildberries?: string
}

/** Общие поля каталога: название и превью. */
export interface CatalogItem {
  label: string
  image: string
}

/** Текст для карточки в квизе. */
export interface QuizCardCopy {
  subtitle: string
}

// ─── Коннекторы ─────────────────────────────────────────────────────────────

export interface JointCatalogItem extends CatalogItem {
  unitPrices: Record<CrossSection, number>
  links: MarketplaceLinks
}

export const JOINT_CATALOG: Record<JointType, JointCatalogItem> = {
  [JointType.ExternalCorner]: {
    label: 'Внешний угол',
    image: '/assets/images/conn_3_ug.png',
    unitPrices: {
      [CrossSection.Square100]: 1200,
      [CrossSection.Square150]: 1500,
    },
    links: {
      ozon: 'https://www.ozon.ru/search/?text=коннектор+внешний+угол+брус',
      wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=коннектор+угол+брус',
    },
  },
  [JointType.IntermediateDepth]: {
    label: 'Промежуточный',
    image: '/assets/images/conn_t.png',
    unitPrices: {
      [CrossSection.Square100]: 900,
      [CrossSection.Square150]: 1150,
    },
    links: {
      ozon: 'https://www.ozon.ru/search/?text=коннектор+промежуточный+брус',
      wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=коннектор+промежуточный+брус',
    },
  },
  [JointType.PillarBase]: {
    label: 'Основание стойки',
    image: '/assets/images/conn_opor.png',
    unitPrices: {
      [CrossSection.Square100]: 500,
      [CrossSection.Square150]: 650,
    },
    links: {
      ozon: 'https://www.ozon.ru/search/?text=коннектор+основание+стойки+брус',
      wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=коннектор+основание+стойки',
    },
  },
}

// ─── Сечение бруса ───────────────────────────────────────────────────────────

export interface CrossSectionCatalogItem extends CatalogItem, QuizCardCopy {}

export const CROSS_SECTION_CATALOG: Record<CrossSection, CrossSectionCatalogItem> = {
  [CrossSection.Square100]: {
    label: '10 × 10 см',
    image: '/assets/images/timber100.png',
    subtitle: 'Универсально и бюджетно',
  },
  [CrossSection.Square150]: {
    label: '15 × 15 см',
    image: '/assets/images/timber150.png',
    subtitle: 'Смотрится основательно, чуть дороже',
  },
}

/** Цена бруса за м³ (₽). */
export const TIMBER_PRICE_PER_CUBIC_METER = 20_000

// ─── Основание ───────────────────────────────────────────────────────────────

export interface BaseTypeCatalogItem extends CatalogItem, QuizCardCopy {}

export const BASE_TYPE_CATALOG: Record<BaseType, BaseTypeCatalogItem> = {
  [BaseType.Perimeter]: {
    label: 'Без основания',
    image: '/assets/images/base_pr.png',
    subtitle: 'Брус по периметру',
  },
  [BaseType.Slab]: {
    label: 'Крепление к основанию',
    image: '/assets/images/base_opor.png',
    subtitle: 'Фундамент, винтовые сваи',
  },
}

// ─── Пресеты размеров (квиз) ─────────────────────────────────────────────────

export interface DimensionPresetCatalogItem extends CatalogItem, QuizCardCopy {
  id: string
  dimensions: CanopyDimensions
}

export const DIMENSION_PRESET_CATALOG: DimensionPresetCatalogItem[] = [
  {
    id: '3x3',
    label: '3 × 3 м',
    subtitle: 'Высота 3 м — компактная беседка',
    image: '/assets/quiz/size-3x3.svg',
    dimensions: { width: 3, depth: 3, height: 3 },
  },
  {
    id: '3x4',
    label: '3 × 4 м',
    subtitle: 'Высота 3 м — средний формат',
    image: '/assets/quiz/size-3x4.svg',
    dimensions: { width: 3, depth: 4, height: 3 },
  },
  {
    id: '3x5',
    label: '3 × 5 м',
    subtitle: 'Высота 3 м — просторный навес',
    image: '/assets/quiz/size-3x5.svg',
    dimensions: { width: 3, depth: 5, height: 3 },
  },
  {
    id: '4x4',
    label: '4 × 4 м',
    subtitle: 'Высота 3 м — большая беседка',
    image: '/assets/quiz/size-4x4.svg',
    dimensions: { width: 4, depth: 4, height: 3 },
  },
]

// ─── Освещение / гирлянды ────────────────────────────────────────────────────

export interface GarlandLayoutCatalogItem extends CatalogItem {
  /** Цена за погонный метр (₽); только для вариантов с гирляндой. */
  pricePerMeter?: number
  links?: MarketplaceLinks
}

export const GARLAND_LAYOUT_CATALOG: Record<GarlandLayout, GarlandLayoutCatalogItem> = {
  [GarlandLayout.Cross]: {
    label: 'Крест накрест',
    image: '/assets/images/girlanda.png',
    pricePerMeter: 450,
  },
  [GarlandLayout.Perimeter]: {
    label: 'По периметру',
    image: '/assets/images/girlanda.png',
    pricePerMeter: 450,
  },
  [GarlandLayout.None]: {
    label: 'Без гирлянд',
    image: '/assets/images/clear.png',
  },
  [GarlandLayout.Ozon]: {
    label: 'Озон',
    image: '/assets/textures/ozon.webp',
  },
  [GarlandLayout.Wildberries]: {
    label: 'ВБ',
    image: '/assets/textures/wb.webp',
  },
  [GarlandLayout.Marketplaces]: {
    label: 'Маркетплейсы',
    image: '/assets/textures/ozon.webp',
  },
}

// ─── Мебель ──────────────────────────────────────────────────────────────────

export interface FurnitureCatalogItem extends CatalogItem {
  unitPrice?: number
  links?: MarketplaceLinks
}

export const FURNITURE_CATALOG: Record<FurnitureLayout, FurnitureCatalogItem> = {
  [FurnitureLayout.None]: {
    label: 'Убрать все',
    image: '/assets/images/clear.png',
  },
  [FurnitureLayout.Test]: {
    label: 'Тест',
    image: '/assets/quiz/base-slab.svg',
    unitPrice: 3_500,
  },
  [FurnitureLayout.Swing]: {
    label: 'Качели',
    image: '/assets/images/swing.png',
    unitPrice: 12_900,
    links: {
      ozon: 'https://www.ozon.ru/search/?text=качели+садовые',
      wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=качели+садовые',
    },
  },
  [FurnitureLayout.GardenSet1]: {
    label: 'Комплект садовой мебели №1',
    image: '/assets/images/mebel1.png',
    unitPrice: 24_500,
    links: {
      ozon: 'https://www.ozon.ru/search/?text=комплект+садовой+мебели',
      wildberries: 'https://www.wildberries.ru/catalog/0/search.aspx?search=комплект+садовой+мебели',
    },
  },
}

// ─── Хелперы ─────────────────────────────────────────────────────────────────

export function jointUnitPrice(joint: JointType, crossSection: CrossSection): number {
  return JOINT_CATALOG[joint].unitPrices[crossSection]
}

export function catalogLabels<T extends string>(
  catalog: Record<T, CatalogItem>,
): Record<T, string> {
  return Object.fromEntries(
    Object.entries(catalog).map(([key, item]) => [key, (item as CatalogItem).label]),
  ) as Record<T, string>
}

export function catalogImages<T extends string>(
  catalog: Record<T, CatalogItem>,
): Record<T, string> {
  return Object.fromEntries(
    Object.entries(catalog).map(([key, item]) => [key, (item as CatalogItem).image]),
  ) as Record<T, string>
}

/** Все URL превью для предзагрузки в квизе. */
export const QUIZ_CATALOG_IMAGE_URLS = [
  ...Object.values(BASE_TYPE_CATALOG).map(item => item.image),
  ...Object.values(CROSS_SECTION_CATALOG).map(item => item.image),
]

export const GARLAND_LAYOUT_LABELS = catalogLabels(GARLAND_LAYOUT_CATALOG)
export const FURNITURE_LAYOUT_LABELS = catalogLabels(FURNITURE_CATALOG)
