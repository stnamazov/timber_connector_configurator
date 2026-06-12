/** Максимальное провисание провода в центре пролёта (м), если не задано явно. */
export const GARLAND_SAG = 0.15

/** Провисание второй диагонали в режиме «крест накрест» (м). */
export const GARLAND_CROSS_SECOND_SAG = 0.22

/** Расстояние между лампочками вдоль гирлянды (м). */
export const GARLAND_BULB_SPACING = 0.27

/** Насколько лампочка ниже провода (м). */
export const GARLAND_BULB_DROP = 0.045

/** Радиус лампочки (icosphere). */
export const GARLAND_BULB_RADIUS = 0.036

/** Сегментов аппроксимации провода. */
export const GARLAND_WIRE_SEGMENTS = 32

export const GARLAND_WIRE_COLOR = '#2a2520'
export const GARLAND_BULB_COLOR = '#fff4d6'
export const GARLAND_BULB_EMISSIVE = '#ffcc66'

/** Невидимые источники на гирлянде (не на каждой лампочке). */
export const GARLAND_LIGHT_COUNT = 3
export const GARLAND_LIGHT_COLOR = '#ffcc88'
export const GARLAND_LIGHT_INTENSITY = 6
export const GARLAND_LIGHT_DISTANCE = 8
export const GARLAND_LIGHT_DECAY = 2

/** Цена гирлянды за погонный метр (₽). */
export const GARLAND_PRICE_PER_METER = 450

/** Превью для сметы. */
export const GARLAND_CATALOG_IMAGE = '/assets/textures/ozon.webp'

export type GarlandPoint = [number, number, number]
