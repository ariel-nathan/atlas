import type {District} from '../types.ts'
import {theatre} from './hakawati/theatre.ts'
import {mainHouse} from './hakawati/house.ts'

// Map controls © OpenStreetMap contributors, ODbL 1.0. See
// docs/research/jerusalem-hakawati.md for the dated survey and building phases.
const district: District = {
  id:'hakawati',
  name:'El-Hakawati and the American Colony',
  issue:'ATLAS-0038',
  summary:'The former al-Nuzha cinema opened as El-Hakawati in 1984. Farther north, the American Colony Hotel preserves the courtyard of a nineteenth-century Palestinian home.',
  observations:[
    'Red grilles flank the arched theatre door.',
    'A fountain stands between the hotel’s gallery and its low south terrace.',
    'Three arches open onto a balcony above the old Nablus Road frontage.'
  ],
  landmarks:[{
    id:'el-hakawati',
    name:'Palestinian National Theatre · El-Hakawati',
    lon:35.22974, lat:31.78863, clear:13, range:91, yaw:-.79,
    note:'The troupe rebuilt the burnt al-Nuzha cinema and opened the theatre on 9 May 1984. The entrance faces a patterned court. Its direction and the height of the hall are estimates.',
    build:theatre
  },{
    id:'american-colony-hotel',
    name:'American Colony Hotel',
    lon:35.22937, lat:31.78978, clear:17, range:82, yaw:-.58,
    note:'The al-Husseini house once faced Nablus Road. A new south porch shifted the entrance in 1926. The tall northeast wing dates to the 1960s. Roof heights are approximate.',
    build:mainHouse
  }]
}

export default district
