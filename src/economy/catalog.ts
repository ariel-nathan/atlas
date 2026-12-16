// A unit of food is a day's provisions for one adult. Other units are loads,
// bundles or sets. Values are denominated in the local cost of one ration.
export const goods = [
  'food', 'grain', 'wood', 'stone', 'ore', 'tools', 'fiber', 'cloth', 'herbs', 'medicine',
] as const
export type Good = typeof goods[number]
export type Amounts = Record<Good, number>

export const baseValue: Amounts = {
  food: 1, grain: .59, wood: .82, stone: .94, ore: 1.5, tools: 3.6,
  fiber: .56, cloth: 2.3, herbs: .94, medicine: 3.2,
}

// The target represents desired safety stock per resident. It is a price
// signal, never a source of supplies. Warehouses begin with several days' food.
export const target: Amounts = {
  food: 3.9, grain: 1.45, wood: .54, stone: .32, ore: .14, tools: .105,
  fiber: .22, cloth: .12, herbs: .105, medicine: .095,
}

export function emptyStores(): Amounts {
  return {
    food: 0, grain: 0, wood: 0, stone: 0, ore: 0, tools: 0, fiber: 0, cloth: 0,
    herbs: 0, medicine: 0,
  }
}

// Productivity differs as the share of the workforce cultivating food falls.
// Later agricultural yields also depend more heavily on manufactured tools.
export const foodShare = [.70, .62, .52, .46, .45, .38, .30, .22]
export const cropsBySeason = [1.01, 1.13, 1.24, .70]
export const forageBySeason = [1.10, 1.13, 1.17, .72]
export const fishBySeason = [1.04, 1.02, 1.06, .89]

// Relative local yields, followed by the partners that bring outside prices
// and supplies to the local market. Names stay neutral across historical eras.
export type District = {
  crop: number
  wood: number
  pasture: number
  stone: number
  fish: number
  partners: readonly string[]
}

function district(
  crop: number, wood: number, pasture: number, stone: number, fish: number,
  ...partners: string[]
): District {
  return { crop, wood, pasture, stone, fish, partners }
}

export const districts: Record<string, District> = {
  europe: district(1.04, 1.18, 1.04, 1.03, .98, 'Upper valley', 'Forest hamlets', 'Lower river'),
  mediterranean: district(1.02, .84, .96, 1.24, 1.15, 'Inland terraces', 'Coastal villages', 'Hill farms'),
  nile: district(1.24, .58, .91, 1.13, 1.02, 'Delta villages', 'Upper river', 'Desert oases'),
  westAfrica: district(1.03, 1.14, 1.06, .92, 1.05, 'River towns', 'Sahel camps', 'Forest villages'),
  eastAfrica: district(.94, .91, 1.22, 1.05, .97, 'Highland villages', 'Lake shore', 'Grassland camps'),
  andes: district(.99, .79, 1.13, 1.23, 1.01, 'Mountain passes', 'High pasture', 'Coastal settlements'),
  mesoamerica: district(1.12, 1.13, .87, 1.05, .98, 'Upland farms', 'Lakeshore', 'Lowland villages'),
  northAmerica: district(1.01, 1.32, .98, .94, 1.16, 'Great river', 'Forest camps', 'Lake villages'),
  china: district(1.18, .99, .93, .97, 1.04, 'Southern terraces', 'River ports', 'Upland farms'),
  japan: district(1.07, 1.12, .89, .91, 1.27, 'Bay settlements', 'Mountain villages', 'Western shore'),
  india: district(1.15, 1.08, 1.07, .96, .98, 'Inland plateau', 'Rice farms', 'River plain'),
  mesopotamia: district(1.15, .63, 1.08, .86, .99, 'Upland settlements', 'River delta', 'Oasis farms'),
  oceania: district(1.03, 1.22, .89, .74, 1.34, 'Outer islands', 'Lagoon villages', 'Forest camps'),
  steppe: district(.86, .72, 1.30, 1.09, .89, 'Grassland camps', 'Mountain settlements', 'River crossings'),
}

// Entries share a gameplay effect across eras. The first is inherited.
// The rest improve yields, tools, trade, building, storage and health in turn.
export const advances = [
  ['Knapped stone', 'Seasonal gathering', 'Composite tools', 'Exchange trails', 'Hide shelters', 'Food drying', 'Medicinal plants'],
  ['Domestication', 'Seed selection', 'Ground stone tools', 'River trade', 'Timber framing', 'Pottery storage', 'Herb gardens'],
  ['Metalworking', 'Irrigation canals', 'Cast tools', 'Standard weights', 'Brick molds', 'Raised granaries', 'Prepared remedies'],
  ['Written records', 'Crop rotation', 'Improved furnaces', 'Road stations', 'Lime mortar', 'Sealed jars', 'Public cisterns'],
  ['Masonry', 'Water mills', 'Improved bellows', 'Merchant guilds', 'Timber trusses', 'Cellar storage', 'Public infirmary'],
  ['Printing', 'Improved ploughs', 'Machine tools', 'Trade ledgers', 'Mechanical hoists', 'Preserving jars', 'Public sanitation'],
  ['Steam power', 'Mechanical reaping', 'Mass production', 'Rail freight', 'Steel framing', 'Refrigeration', 'Water treatment'],
  ['Electrification', 'Precision farming', 'Automation', 'Container freight', 'Prefabrication', 'Cold chain', 'Preventive care'],
] as const

export const jobOutputs: Record<string, Good> = {
  Farmer: 'food', Fisher: 'food', Herdsman: 'food', Gatherer: 'food', Baker: 'food',
  Woodcutter: 'wood', Miner: 'stone', Artisan: 'tools', Weaver: 'cloth', Healer: 'medicine',
}
