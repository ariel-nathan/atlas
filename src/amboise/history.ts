import type {WorldState,Site,TradingPartner} from '../history.ts'
import type {AmboiseLayout} from './layout.ts'
import {AMBOISE} from '../earth/geodesy.ts'

export const siteId='amboise'
export const year=1495
export const firstDay=273 // 1 October, first month of the first roll of the château accounts
export const quarterEnd=364
export const startDay=firstDay
export const reconstructionSeed=149510
export const startMinute=14*60+30
export const headcount=2000
export interface HistoricalScene {world:WorldState;plan:AmboiseLayout;partners:TradingPartner[]}

export function amboiseScene(plan:AmboiseLayout):HistoricalScene{
  // A rounded working population between two documented historical estimates.
  // No inferred regional totals, wars, state boundaries or country-level GDP.
  const place:Site={
    id:siteId,name:'Amboise',region:'europe',lat:AMBOISE.lat,lon:AMBOISE.lon,era:4,
    population:headcount,polity:'Kingdom of France',culture:'Touraine',tradition:'',
    technology:['Watermills','Timber framing','Stone cutting','River transport','Slate roofing'],
    prosperity:69,seed:reconstructionSeed,geography:'Loire Valley',staple:'wheat',specialty:'limestone',
    residents:headcount,founded:0,capitalId:siteId,migration:0,migrationRate:0,birthRate:0,deathRate:0,food:1
  }
  const world:WorldState={
    year,population:headcount,sites:[place],routes:[],
    events:[
      {year:1495,siteId,kind:'trade',text:'Stone for the royal works is delivered at the river port.'},
      {year:1493,siteId,kind:'society',text:'The chapel of Saint-Hubert stands above the town.'},
      {year:1484,siteId,kind:'society',text:'The new parish church is consecrated below the château.'},
      {year:1434,siteId,kind:'society',text:'Amboise becomes a royal possession.'}
    ]
  }
  // Origins are attested. Volumes, routes and prices are simulation parameters.
  const partners:TradingPartner[]=[
    {name:'Lussault',good:'stone',volume:62,distance:6},
    {name:'Belleroche',good:'stone',volume:43,distance:46},
    {name:'Bourré',good:'stone',volume:36,distance:26},
    {name:'Les Terriz',good:'stone',volume:24,distance:44}
  ]
  return {world,plan,partners}
}
