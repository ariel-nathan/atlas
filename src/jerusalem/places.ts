/** Civilian camera targets, December 2026. Sources and framing choices in
 * docs/research/core-gazetteer.md. Coordinates are WGS 84 degrees, range is
 * in metres and yaw places the camera in radians from south towards east. */
export const places: Array<{
  id: string
  name: string
  he: string
  ar: string
  lat: number
  lon: number
  note: string
  range: number
  yaw?: number
}> = [
  {
    id: 'mahane-yehuda', name: 'Mahane Yehuda Market',
    he: 'שוק מחנה יהודה', ar: 'سوق محانيه يهودا',
    lat: 31.7856, lon: 35.2122, range: 320, yaw: 0.54,
    note: 'Covered lanes lead through the shuk, where produce stalls share space with cafés and restaurants.'
  },
  {
    id: 'navon-station', name: 'Yitzhak Navon Station',
    he: 'תחנת הרכבת ירושלים – יצחק נבון', ar: 'محطة قطار القدس – يتسحاق نافون',
    lat: 31.7882, lon: 35.2024, range: 610, yaw: 1.18,
    note: 'The high-speed rail line opened here in 2018. Just west, trams cross the Chords Bridge.'
  },
  {
    id: 'arazim-valley', name: 'Arazim Valley',
    he: 'עמק הארזים', ar: 'وادي الأرز',
    lat: 31.8028, lon: 35.1728, range: 1230, yaw: -1.02,
    note: 'Old farm terraces and patches of native scrub break up the slopes below the northern neighbourhoods.'
  },
  {
    id: 'ein-karem', name: 'Ein Karem',
    he: 'עין כרם', ar: 'عين كارم',
    lat: 31.7667, lon: 35.1620, range: 840, yaw: -0.93,
    note: 'Artists have opened galleries among the gardens of this former village in the western hills.'
  },
  {
    id: 'biblical-zoo', name: 'Jerusalem Biblical Zoo',
    he: 'גן החיות התנ״כי', ar: 'حديقة الحيوان التوراتية في القدس',
    lat: 31.7454, lon: 35.1761, range: 890, yaw: 0.68,
    note: 'The zoo opened here in 1993. Paths link two levels of exhibits in a valley with an artificial lake.'
  },
  {
    id: 'gazelle-valley', name: 'Gazelle Valley',
    he: 'עמק הצבאים', ar: 'وادي الغزلان',
    lat: 31.7594, lon: 35.1950, range: 970, yaw: -0.36,
    note: 'Residents campaigned to keep this valley open for mountain gazelles. It became a park in 2015.'
  },
  {
    id: 'givat-ram-gardens', name: 'Givat Ram Botanical Gardens',
    he: 'הגן הבוטני בגבעת רם', ar: 'الحديقة النباتية في جفعات رام',
    lat: 31.7687, lon: 35.2001, range: 580, yaw: -1.18,
    note: 'Six sections group plants by region, including southern Africa, Australia and the Mediterranean.'
  },
  {
    id: 'israel-museum', name: 'Israel Museum',
    he: 'מוזיאון ישראל', ar: 'متحف إسرائيل',
    lat: 31.7725, lon: 35.2042, range: 590, yaw: -1.65,
    note: 'Isamu Noguchi’s sculpture garden on the west side opened with the museum in 1965.'
  },
  {
    id: 'national-library', name: 'National Library of Israel',
    he: 'הספרייה הלאומית', ar: 'المكتبة الوطنية الإسرائيلية',
    lat: 31.7775, lon: 35.2032, range: 350, yaw: -0.74,
    note: 'A round skylight tops the reading room in the library’s new home, which opened in 2023.'
  },
  {
    id: 'sacher-park', name: 'Sacher Park',
    he: 'גן סאקר', ar: 'حديقة ساكر',
    lat: 31.7806, lon: 35.2077, range: 820, yaw: 2.66,
    note: 'Opposite the lanes of Nachlaot, paths cross broad lawns with room for picnics and play.'
  },
  {
    id: 'jerusalem-theatre', name: 'Jerusalem Theatre',
    he: 'תיאטרון ירושלים', ar: 'مسرح القدس',
    lat: 31.7689, lon: 35.2156, range: 300, yaw: 2.71,
    note: 'Curved walls follow the hillside. Three sculptures by Yehiel Shemi link the plaza, entrance and foyer.'
  },
  {
    id: 'first-station', name: 'First Station',
    he: 'התחנה הראשונה', ar: 'محطة قطار القدس العثمانية',
    lat: 31.7669, lon: 35.2247, range: 380, yaw: 0.35,
    note: 'The first train from Jaffa arrived in 1892. The old terminus reopened in 2013 for dining and the arts.'
  },
  {
    id: 'beit-safafa', name: 'Beit Safafa',
    he: 'בית צפאפא', ar: 'بيت صفافا',
    lat: 31.7439, lon: 35.2056, range: 970, yaw: -0.76,
    note: 'A boardwalk and cycle path trace the old railway through Beit Safafa as part of Railway Park.'
  },
  {
    id: 'sur-baher', name: 'Sur Baher',
    he: 'צור באהר', ar: 'صور باهر',
    lat: 31.7372, lon: 35.2331, range: 1050, yaw: 0.96,
    note: 'In 2001, the conservation group Riwaq recorded domed roofs and cross vaults in the old village.'
  },
  {
    id: 'al-quds-university', name: 'Al-Quds University',
    he: 'אוניברסיטת אל-קודס', ar: 'جامعة القدس',
    lat: 31.7558, lon: 35.2614, range: 660, yaw: 1.97,
    note: 'The Abu Dis campus opened a hands-on mathematics museum in 2007 to explore patterns in nature.'
  },
  {
    id: 'el-hakawati', name: 'El-Hakawati Theatre',
    he: 'תיאטרון אל-חכוואתי', ar: 'مسرح الحكواتي',
    lat: 31.7886, lon: 35.2298, range: 240, yaw: -0.96,
    note: 'The El-Hakawati troupe turned the former Nuzha cinema into a theatre that opened in May 1984.'
  },
  {
    id: 'scopus-garden', name: 'Mount Scopus Botanical Garden',
    he: 'הגן הבוטני בהר הצופים', ar: 'الحديقة النباتية في جبل المشارف',
    lat: 31.7936, lon: 35.2442, range: 410, yaw: 2.18,
    note: 'Founded in 1931, the garden brings together local plants according to the habitats where they grow.'
  },
  {
    id: 'shuafat', name: 'Shuafat',
    he: 'שועפאט', ar: 'شعفاط',
    lat: 31.8153, lon: 35.2300, range: 830, yaw: -0.26,
    note: 'Shuafat runs along a ridge. The light rail follows Shuafat Road past a stretch of shops.'
  },
  {
    id: 'beit-hanina', name: 'Beit Hanina',
    he: 'בית חנינא', ar: 'بيت حنينا',
    lat: 31.8306, lon: 35.2161, range: 1250, yaw: 1.45,
    note: 'In the old village, Riwaq’s 2001 survey found clusters of adjoining houses around shared courtyards.'
  },
  {
    id: 'upper-wadi-qelt', name: 'Upper Wadi Qelt',
    he: 'נחל פרת – עין פרת', ar: 'وادي القلط – عين فارة',
    lat: 31.8333, lon: 35.3019, range: 760, yaw: -1.21,
    note: 'At Ein Farah, a spring fills a natural rock pool and feeds a stream through the desert gorge.'
  }
]
