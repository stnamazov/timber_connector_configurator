/** Расположение гирлянд и спец-освещения под крышей беседки. */
export enum GarlandLayout {
  Cross = 'cross',
  Perimeter = 'perimeter',
  None = 'none',
  Ozon = 'ozon',
  Wildberries = 'wildberries',
  /** Intro: обе маркетплейс-вывески одновременно. */
  Marketplaces = 'marketplaces',
}

/** Комплектация мебели и доп. элементов внутри беседки. */
export enum FurnitureLayout {
  /** Действие в UI: убрать всю мебель. */
  None = 'none',
  Test = 'test',
  Swing = 'swing',
  GardenSet1 = 'garden-set-1',
}
