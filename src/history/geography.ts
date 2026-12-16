/**
 * Representative catchments for the macro simulation. A point is the location
 * of a playable community. Its population covers a much wider region. Names,
 * identities, borders, and the resulting chronology belong to this world.
 *
 * Dates below describe broad windows of opportunity in years BCE (-) / CE (+)
 * for migration and adoption. They are tuning parameters, not claimed dates for
 * specific archaeological sites. Regional crop choices and independent origins
 * of cultivation informed by https://doi.org/10.1038/s41598-025-92782-3 .
 */

export type Region = 'europe' | 'mediterranean' | 'nile' | 'westAfrica'
  | 'eastAfrica' | 'andes' | 'mesoamerica' | 'northAmerica' | 'china'
  | 'japan' | 'india' | 'mesopotamia' | 'oceania' | 'steppe'

// Local opportunity windows for permanent food production, craft specialists,
// public works, regional states, print and ocean travel, motors, and electronics.
// Administrative eras do not imply the same metallurgy or crops everywhere.
const windows = {
  atlantic: [-5000, -2100, -620, 475, 1470, 1780, 1945],
  northern: [-3800, -1600, -250, 625, 1490, 1810, 1947],
  danube: [-6400, -2900, -750, 490, 1460, 1820, 1950],
  maritime: [-6200, -2700, -790, 480, 1450, 1805, 1945],
  neareast: [-9500, -3400, -760, 570, 1450, 1840, 1952],
  nile: [-5600, -3150, -750, 560, 1490, 1840, 1952],
  sahel: [-3600, -950, 120, 730, 1530, 1870, 1959],
  forest: [-2500, -400, 520, 1100, 1560, 1890, 1960],
  horn: [-3800, -1400, -320, 580, 1520, 1860, 1958],
  savanna: [-1750, -400, 470, 980, 1580, 1870, 1958],
  steppe: [-4400, -2400, -600, 600, 1510, 1850, 1950],
  oasis: [-6500, -2500, -710, 530, 1490, 1860, 1953],
  indus: [-7100, -2800, -640, 485, 1495, 1825, 1950],
  monsoon: [-4200, -1800, -390, 550, 1490, 1855, 1954],
  rice: [-7000, -1950, -730, 510, 1450, 1845, 1950],
  delta: [-4300, -1450, -250, 630, 1500, 1860, 1952],
  island: [-1150, -450, 155, 760, 1550, 1850, 1948],
  corn: [-6000, -1550, -120, 770, 1515, 1850, 1950],
  mountain: [-6200, -2350, -310, 680, 1540, 1850, 1955],
  earthwork: [-2500, -510, 500, 940, 1540, 1810, 1945],
  coast: [-250, 640, 940, 1200, 1630, 1830, 1946],
  amazon: [-4300, -490, 420, 1070, 1580, 1870, 1955],
  outback: [-400, 480, 940, 1200, 1730, 1840, 1948],
  highland: [-5100, -510, 120, 870, 1650, 1880, 1960],
  pacific: [-1100, 30, 640, 1020, 1640, 1860, 1952],
}

type Row = [
  name: string, geography: string, region: Region, lat: number, lon: number,
  arrival: number, opportunities: keyof typeof windows,
  staple: string, specialty: string,
  // Relative carrying capacity during agrarian and industrial phases.
  early: number, late: number,
]

const atlas: Row[] = [
  // Europe and the Mediterranean
  ['Valmont', 'Loire Valley', 'europe', 47.35, 0.96, -43000, 'atlantic', 'wheat', 'linen', 12, 72],
  ['Aldermere', 'Thames Basin', 'europe', 51.58, -1.17, -10700, 'atlantic', 'barley', 'wool', 6, 78],
  ['Nordvik', 'Oslofjord', 'europe', 59.74, 10.46, -9000, 'northern', 'rye', 'timber', 2, 28],
  ['Greifenau', 'Rhine Valley', 'europe', 50.40, 7.54, -38000, 'atlantic', 'rye', 'pottery', 11, 123],
  ['Vesna', 'Vistula Basin', 'europe', 52.23, 20.92, -14500, 'northern', 'oats', 'amber', 4, 63],
  ['Dobrava', 'Middle Danube', 'europe', 45.29, 19.81, -43000, 'danube', 'wheat', 'copper', 6, 68],
  ['Ladiv', 'Dnieper Basin', 'steppe', 49.44, 32.02, -34000, 'steppe', 'millet', 'honey', 5, 66],
  ['Zarechye', 'Upper Volga', 'steppe', 57.62, 39.83, -11500, 'northern', 'rye', 'pelts', 3, 110],
  ['Alvora', 'Tagus Valley', 'mediterranean', 39.91, -4.1, -40000, 'maritime', 'wheat', 'olive oil', 8, 60],
  ['Bellacqua', 'Po Valley', 'mediterranean', 45.05, 10.03, -40500, 'maritime', 'wheat', 'glass', 10, 60],
  ['Helikia', 'Aegean Coast', 'mediterranean', 38.18, 23.72, -45000, 'maritime', 'barley', 'olives', 4, 15],
  ['Thalena', 'Anatolian Plateau', 'mediterranean', 37.97, 32.52, -50000, 'neareast', 'emmer', 'obsidian', 9, 90],
  ['Tamrith', 'Atlas Foothills', 'mediterranean', 34.07, -5.03, -50000, 'maritime', 'barley', 'dyes', 4, 82],
  ['Nesara', 'Gulf of Tunis', 'mediterranean', 36.73, 10.18, -50000, 'maritime', 'wheat', 'olive oil', 3, 20],

  // African rivers, grasslands and littorals
  ['Nefru', 'Lower Nile', 'nile', 30.21, 31.23, -50000, 'nile', 'emmer', 'papyrus', 7, 116],
  ['Keset', 'Nubian Nile', 'nile', 18.47, 31.84, -50000, 'nile', 'barley', 'gold', 2, 52],
  ['Zeraye', 'Ethiopian Highlands', 'eastAfrica', 12.56, 37.44, -50000, 'horn', 'teff', 'coffee', 5, 161],
  ['Kitala', 'Lake Victoria', 'eastAfrica', -0.14, 34.76, -50000, 'savanna', 'sorghum', 'barkcloth', 3, 206],
  ['Pwani', 'Swahili Coast', 'eastAfrica', -6.77, 39.17, -50000, 'savanna', 'millet', 'resin', 2, 84],
  ['Mbano', 'Zambezi Valley', 'eastAfrica', -16.16, 33.58, -50000, 'savanna', 'sorghum', 'copper', 2, 84],
  ['Luthando', 'Eastern Cape', 'eastAfrica', -32.84, 27.40, -50000, 'savanna', 'millet', 'hides', 1, 82],
  ['Anjaroa', 'Central Madagascar', 'eastAfrica', -18.94, 47.53, 400, 'delta', 'rice', 'raffia', 0.6, 32],
  ['Kinsoli', 'Congo Basin', 'westAfrica', -4.39, 15.27, -50000, 'forest', 'yams', 'palm oil', 3, 180],
  ['Iloba', 'Lower Niger', 'westAfrica', 6.64, 6.71, -50000, 'forest', 'yams', 'bronze work', 6, 253],
  ['Akwari', 'Volta Basin', 'westAfrica', 7.64, -0.54, -50000, 'forest', 'millet', 'gold', 3, 104],
  ['Sondala', 'Inner Niger Delta', 'westAfrica', 14.54, -4.1, -50000, 'sahel', 'river rice', 'salt', 4, 89],
  ['Tamina', 'Senegal Valley', 'westAfrica', 16.00, -15.9, -50000, 'sahel', 'pearl millet', 'cloth', 2, 49],
  ['Garima', 'Lake Chad', 'westAfrica', 12.36, 14.58, -50000, 'sahel', 'sorghum', 'leather', 2, 86],

  // West, central and southern Asia
  ['Ainur', 'Jordan Valley', 'mesopotamia', 31.91, 35.43, -50000, 'neareast', 'emmer', 'cedar', 4, 54],
  ['Urasha', 'Tigris Plain', 'mesopotamia', 33.32, 44.42, -50000, 'neareast', 'barley', 'textiles', 6, 48],
  ['Maribah', 'Arabian Highlands', 'mesopotamia', 15.39, 44.25, -50000, 'neareast', 'sorghum', 'incense', 3, 94],
  ['Daryun', 'Iranian Plateau', 'mesopotamia', 32.65, 51.66, -50000, 'oasis', 'wheat', 'carpets', 8, 91],
  ['Orsani', 'Caucasus Foothills', 'steppe', 41.80, 44.78, -45000, 'oasis', 'barley', 'copper', 2, 18],
  ['Saryk', 'Syr Darya', 'steppe', 41.32, 69.3, -41000, 'oasis', 'millet', 'horses', 4, 72],
  ['Tengal', 'Orkhon Valley', 'steppe', 47.2, 102.83, -38000, 'steppe', 'millet', 'felt', 1, 10],
  ['Arshan', 'Lake Baikal', 'steppe', 52.29, 104.30, -27000, 'steppe', 'barley', 'pelts', 0.6, 28],
  ['Chayir', 'Lower Indus', 'india', 27.34, 68.13, -50000, 'indus', 'wheat', 'cotton', 12, 244],
  ['Vaijala', 'Upper Ganges', 'india', 26.42, 80.34, -50000, 'indus', 'wheat', 'indigo', 32, 595],
  ['Sundari', 'Ganges Delta', 'india', 23.63, 90.34, -50000, 'monsoon', 'rice', 'muslin', 18, 360],
  ['Devapur', 'Deccan Plateau', 'india', 17.44, 78.46, -50000, 'monsoon', 'millet', 'cotton', 18, 476],
  ['Niralai', 'Kaveri Delta', 'india', 10.81, 79.11, -50000, 'monsoon', 'rice', 'pepper', 16, 260],
  ['Kyiru', 'Tibetan Plateau', 'steppe', 29.65, 91.13, -20000, 'steppe', 'barley', 'wool', 1, 28],

  // East and Southeast Asia
  ['Qinghe', 'Yellow River', 'china', 34.77, 113.64, -44000, 'rice', 'millet', 'silk', 34, 457],
  ['Yuelin', 'Yangtze Basin', 'china', 30.58, 114.26, -46000, 'rice', 'rice', 'porcelain', 35, 402],
  ['Yunzhou', 'Sichuan Basin', 'china', 30.67, 104.04, -45000, 'rice', 'rice', 'salt', 17, 235],
  ['Lianhua', 'Pearl River', 'china', 23.12, 113.21, -50000, 'delta', 'rice', 'tea', 14, 279],
  ['Beiyuan', 'Liao Plain', 'china', 41.7, 123.38, -37000, 'rice', 'millet', 'ginseng', 5, 147],
  ['Haneul', 'Han River', 'japan', 37.54, 127.12, -38000, 'delta', 'rice', 'pottery', 6, 78],
  ['Aokawa', 'Kansai Plain', 'japan', 34.83, 135.64, -33000, 'island', 'rice', 'lacquerware', 7, 125],
  ['Tamlin', 'Red River Delta', 'china', 21.06, 105.86, -50000, 'delta', 'rice', 'lacquer', 4, 115],
  ['Sovann', 'Mekong Basin', 'india', 12.98, 104.83, -50000, 'delta', 'rice', 'resin', 4, 47],
  ['Maliwan', 'Chao Phraya', 'india', 14.33, 100.54, -50000, 'delta', 'rice', 'teak', 3, 130],
  ['Sukala', 'Java Plain', 'oceania', -7.66, 110.38, -50000, 'delta', 'rice', 'spices', 8, 322],
  ['Mayari', 'Luzon Plain', 'oceania', 15.02, 120.70, -41000, 'delta', 'rice', 'fiber', 1.5, 119],

  // Pacific
  ['Wagana', 'New Guinea Highlands', 'oceania', -5.86, 144.2, -44000, 'highland', 'taro', 'shells', 1, 16],
  ['Mirrala', 'Murray Basin', 'oceania', -35.33, 144.05, -46000, 'outback', 'grass seed', 'stone', 0.4, 28],
  ['Vaiora', 'North Island', 'oceania', -37.78, 175.27, 1260, 'pacific', 'sweet potato', 'flax', 0.12, 5],
  ['Talavai', 'Viti Levu', 'oceania', -17.68, 177.64, -1100, 'pacific', 'taro', 'barkcloth', 0.1, 1.8],
  ['Moanui', 'Hawaiian Islands', 'oceania', 19.66, -155.09, 1050, 'pacific', 'taro', 'cordage', 0.2, 1.5],

  // The Americas
  ['Nunaka', 'Tanana Basin', 'northAmerica', 64.82, -147.76, -17900, 'coast', 'salmon', 'hides', 0.1, 2],
  ['Tayala', 'Salish Sea', 'northAmerica', 49.12, -122.85, -15500, 'coast', 'salmon', 'cedar', 0.3, 32],
  ['Awanik', 'Great Lakes', 'northAmerica', 43.74, -79.54, -10700, 'earthwork', 'maize', 'copper', 0.5, 88],
  ['Owanau', 'St. Lawrence', 'northAmerica', 46.77, -71.3, -9800, 'earthwork', 'maize', 'pelts', 0.3, 45],
  ['Iskala', 'Mississippi Valley', 'northAmerica', 38.67, -90.06, -13800, 'earthwork', 'maize', 'shell beads', 1.4, 92],
  ['Sotani', 'Chesapeake Bay', 'northAmerica', 38.85, -76.97, -13200, 'earthwork', 'maize', 'shells', 0.4, 85],
  ['Aritsa', 'Colorado Plateau', 'northAmerica', 36.07, -107.95, -14500, 'earthwork', 'maize', 'turquoise', 0.8, 58],
  ['Itzara', 'Basin of Mexico', 'mesoamerica', 19.41, -98.96, -13900, 'corn', 'maize', 'obsidian', 8, 131],
  ['Yaxal', 'Yucatán Lowlands', 'mesoamerica', 19.46, -89.66, -13200, 'corn', 'maize', 'cacao', 5, 56],
  ['Amaya', 'Caribbean Highlands', 'mesoamerica', 19.01, -70.66, -4500, 'amazon', 'cassava', 'cotton', 0.9, 45],
  ['Siyari', 'Magdalena Valley', 'andes', 5.17, -74.78, -12700, 'mountain', 'maize', 'gold', 2, 85],
  ['Kallpa', 'Andean Highlands', 'andes', -13.51, -71.97, -12500, 'mountain', 'potatoes', 'alpaca wool', 6, 68],
  ['Wayra', 'Chilean Central Valley', 'andes', -33.56, -70.7, -12400, 'mountain', 'maize', 'copper', 1, 20],
  ['Yaruna', 'Amazon Basin', 'mesoamerica', -3.08, -60.04, -11500, 'amazon', 'cassava', 'resin', 3, 55],
  ['Ibirai', 'Atlantic Forest', 'mesoamerica', -23.57, -46.63, -11800, 'amazon', 'cassava', 'dyes', 1.7, 167],
  ['Taluen', 'Río de la Plata', 'andes', -34.64, -58.49, -10900, 'amazon', 'maize', 'hides', 0.5, 62],
]

export const basins = atlas.map(([name, geography, region, lat, lon, arrival, calendar,
  staple, specialty, early, late]) => ({
  id: name.toLowerCase(), name, geography, region, lat, lon, arrival, staple, specialty,
  early, late, windows: windows[calendar],
  hemisphere: region === 'andes' || region === 'northAmerica' || region === 'mesoamerica'
    ? 1 : calendar === 'pacific' ? 2 : 0,
}))

export type Basin = typeof basins[number]

/** Coarse corridors close gaps left by geographic nearest-neighbor edges. */
export const corridors: [string, string, number][] = [
  ['aldermere', 'nordvik', -2500],
  ['alvora', 'tamrith', -4300], ['bellacqua', 'nesara', -1850],
  ['sondala', 'tamrith', -500], ['garima', 'nesara', -450],
  ['nefru', 'nesara', -2900], ['keset', 'garima', -3600],
  ['pwani', 'maribah', -600], ['pwani', 'niralai', 50], ['anjaroa', 'sukala', 450],
  ['daryun', 'chayir', -3100], ['maribah', 'chayir', -2000],
  ['saryk', 'qinghe', -200], ['tengal', 'saryk', -950], ['saryk', 'ladiv', -1400],
  ['qinghe', 'aokawa', 320], ['lianhua', 'sukala', 610],
  ['niralai', 'sukala', 120], ['sundari', 'maliwan', -890], ['sukala', 'wagana', -1400],
  ['wagana', 'talavai', -1100], ['talavai', 'moanui', 1050], ['talavai', 'vaiora', 1250],
  ['mirrala', 'vaiora', 1780], ['mirrala', 'sukala', 1580], ['moanui', 'tayala', 1780],
  ['nunaka', 'tayala', -15500], ['tayala', 'aritsa', -4500],
  ['aritsa', 'itzara', -2200], ['iskala', 'itzara', 300], ['yaxal', 'siyari', -1000],
  ['siyari', 'kallpa', -2600], ['siyari', 'yaruna', -1500],
  ['alvora', 'amaya', 1495], ['alvora', 'ibirai', 1500], ['aldermere', 'sotani', 1600],
  ['valmont', 'owanau', 1535], ['mayari', 'itzara', 1570],
  ['tamina', 'ibirai', 1620], ['sundari', 'aldermere', 1660],
]
