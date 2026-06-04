/** Шаг между линиями досок основания (м). */
export const FOUNDATION_PLANK_PITCH = 0.10

/** Цвет досок основания. */
export const FOUNDATION_PLANK_COLOR = '#9F9081'

/** Цвет линий швов основания. */
export const FOUNDATION_PLANK_LINE_COLOR = '#675847'

/** Непрозрачность основного цвета досок. */
export const FOUNDATION_PLANK_OPACITY = 1

/** Непрозрачность линий швов. */
export const FOUNDATION_PLANK_LINE_OPACITY = 1

/** Целевая толщина шва в метрах (может быть увеличена до мин. ширины в пикселях). */
export const FOUNDATION_PLANK_LINE_WIDTH = 0.0001

/**
 * Минимальная полуширина линии в экранных пикселях.
 * Не даёт шву стать уже ~1 px и убирает «ступеньки» на тонких линиях.
 */
export const FOUNDATION_PLANK_LINE_MIN_PX = 0.1

/**
 * Затухание швов при удалении камеры (в долях периода решётки на пиксель).
 * Когда fwidth > fadeEnd, линии плавно исчезают вместо «рваного» moiré.
 */
export const FOUNDATION_PLANK_LINE_FADE_START = 0.1
export const FOUNDATION_PLANK_LINE_FADE_END = 0.35

/** Тонкое плиточное основание под вариантом «без основания». */
export const TILE_FOUNDATION_HEIGHT = 0.01

/** Размер плитки (м): ширина вдоль X, глубина ряда вдоль Z. */
export const TILE_FOUNDATION_TILE_WIDTH = 0.20
export const TILE_FOUNDATION_TILE_DEPTH = 0.10

/** Цвет плитки (швы и бордюр — параметры линий из FOUNDATION_PLANK_LINE_*). */
export const TILE_FOUNDATION_COLOR = '#a8a29e'

/** Бордюрный камень вокруг плиточного основания. */
export const TILE_BORDER_STONE_WIDTH = 0.10
/** Выступ над верхом плитки (м) — 0.5 см. */
export const TILE_BORDER_STONE_ABOVE_TOP = 0.005
export const TILE_BORDER_STONE_ROUGHNESS = 0.92

/** Ступеньки вокруг деревянного основания. */
export const WOOD_STEP_WIDTH = 0.20
export const WOOD_STEP_HEIGHT = 0.10
