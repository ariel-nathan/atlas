import type { Period } from '../period.ts'
import { rock, portico, palace, bethesda, siloam, quarry, houses, kidron, gihon, southernSill } from './temple/controls.ts'
import { sanctuary } from './temple/sanctuary.ts'
import { springBank, springGrade } from './temple/gihon.ts'
import { mountZionStreet, streetGrade } from './temple/sill.ts'
import { enclosure, porticoGrade } from './temple/platform.ts'
import { gardens } from './temple/palace.ts'
import { twins, lowerWater } from './temple/basins.ts'
import { residences } from './temple/houses.ts'
import { cuttings, cliff } from './temple/rock.ts'
import { ledge, northernRock, valley, ascent, ascentGrade } from './temple/valley.ts'
import { pads, zones, buildings } from './temple/plan.ts'
import { routes } from './temple/routes.ts'

const temple: Period = {
  id: 'temple',
  issue: 'ATLAS-0011',
  style: 'herodian',
  year: 30,
  name: 'Second Temple Jerusalem',
  summary: 'The sanctuary rises above a broad stone platform. Between the two built hills a street climbs from the southern pools to the Temple courts.',
  evidence: 'Excavations locate the great retaining walls and parts of the streets. Josephus and later rabbinic descriptions guide the architecture. The rooflines and the northern extent of the city are uncertain.',
  changes: [
    'A high portico spans the south edge of the Temple Mount.',
    'Houses descend past Mount Zion to the pools at Siloam.',
    'At the future Holy Sepulchre, small plots occupy an old quarry.'
  ],
  landmarks: [
    {
      id: 'temple-sanctuary', name: 'The Second Temple', ...rock, clear: 90, range: 262, yaw: 2.16,
      note: 'Fifteen curved steps lead to the higher court. The wide gold-trimmed porch follows ancient descriptions. Its position relative to the summit rock is disputed.',
      build: sanctuary
    },
    {
      id: 'temple-stoa', name: 'Royal Portico', ...portico, clear: 29, range: 361, yaw: -.29,
      note: 'Three aisles cross the southern edge of the platform. Josephus describes a high central roof. The stairs below reach much lower thresholds.',
      ...{ footing: porticoGrade }, build: enclosure
    },
    {
      id: 'temple-palace', name: 'Herod’s western palace', ...palace, clear: 56, range: 375, yaw: 1.14,
      note: 'A great podium supported this palace. Josephus describes planted courts and water channels. The arrangement of halls and gardens is conjectural.',
      build: gardens
    },
    {
      id: 'temple-quarry', name: 'The old quarry', ...quarry, clear: 37, range: 79, yaw: .52,
      note: 'Beneath the later Holy Sepulchre, excavators found quarried rock, traces of burial and small growing plots. Their appearance in 30 CE is uncertain.',
      build: cuttings
    },
    {
      id: 'temple-houses', name: 'Upper City courtyards', ...houses, clear: 36, range: 96, yaw: -.46,
      note: 'The large houses excavated on this hill have open courts, mosaic floors and painted walls. These five plans illustrate the type.',
      build: residences
    },
    {
      id: 'temple-bethesda', name: 'Bethesda pools', ...bethesda, clear: 41, range: 142, yaw: 1.14,
      note: 'The northern basin collected runoff. One reading of the five porticoes in John places the fifth on the divider between the two basins.',
      build: twins
    },
    {
      id: 'temple-ascent', name: 'The stepped ascent', ...valley, clear: 21, range: 85, yaw: -.17,
      note: 'A coin of 30 or 31 CE lay beneath one stretch of paving. Bare patches suggest work in progress along the ascent. Their locations are illustrative.',
      ...{ footing: ascentGrade }, build: ascent
    },
    {
      id: 'temple-siloam', name: 'Siloam and Birkat el-Hamra', ...siloam, clear: 38, range: 134, yaw: .68,
      note: 'A plastered landing at 630.25 m ends at a vertical face. The hollow beyond, the streets above and the amount of open water in 30 CE are uncertain.',
      build: lowerWater
    },
    {
      id: 'temple-kidron', name: 'Benei Hezir and the monolith', ...kidron, clear: 24, range: 59, yaw: -1.25,
      note: 'Two columns mark a family burial place cut into the rock. The pyramid beside it crowns a solid memorial, traditionally called the Tomb of Zechariah.',
      build: cliff
    },
    {
      id: 'temple-antonia', name: 'The northern scarp', ...ledge, clear: 33, range: 132, yaw: .51,
      note: 'Antonia rose above the northwest corner of the courts. This simplified silhouette suggests its scale. The footprint and upper levels are conjectural.',
      build: northernRock
    },
    {
      id: 'temple-gihon', name: 'The slope above Gihon', ...gihon, clear: 19, range: 50, yaw: .96,
      note: 'A retaining wall lined the Kidron. Excavators found a probable lime pit in rubble west of it. The layout of farm plots and whether the pit was in use by 30 CE are uncertain.',
      ...{ footing: springGrade }, build: springBank
    },
    {
      id: 'temple-zion', name: 'Mount Zion street', ...southernSill, clear: 19, range: 71, yaw: 2.36,
      note: 'The earliest gate sill opens onto a stone street 6.7 m wide. A stepped basin was found nearby. The arch, houses and extent of paving by 30 CE remain uncertain.',
      ...{ footing: streetGrade }, build: mountZionStreet
    }
  ],
  zones, routes, pads, buildings
}

export default temple
