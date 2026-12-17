import {formatYear} from './chronology.ts'
import type {Period} from './period.ts'
import type {Destination} from './modern.ts'
import {project} from './projection.ts'

export type Entry=Pick<Period,'id'|'year'|'name'|'summary'|'changes'|'evidence'>&{
  stops:Destination[]
  period?:boolean
  plate?:{name:string,accuracy:string,credit:string,line:string,source:string,overview?:number,environs?:{name:string,accuracy:string,source:string}}
  paperOnly?:boolean
}
export type Frame={year:number,map:boolean}
export type Reading={left:Frame,right?:Frame,active:0|1}
export const date=formatYear
export const title=(frame:Frame)=>date(frame.year)+(frame.map?' · Map':'')
export const contemporary=2026
export const archive:Record<number,NonNullable<Entry['plate']>>={
  1865:{
    name:'Ordnance Survey of Jerusalem, 1864–65',line:'C. W. Wilson · 1865 · NLI',
    credit:'Charles W. Wilson · Wikimedia Commons · Public domain',
    accuracy:'The average displacement at 11 withheld landmarks was 3.84 m RMS. Folds and untested areas can shift more.',
    source:'https://commons.wikimedia.org/wiki/File:1865_Ordnance_Survey_of_Jerusalem_Old_City_full_map.jpg',
    environs:{
      name:'Jerusalem and its environs · 1864–65',
      accuracy:'The outer sheet differs by 5.06 m RMS at 11 landmarks. Fewer reference points survive in the north. A fine line marks the join between the mounted panels.',
      source:'https://www.nli.org.il/en/maps/NNL_ALEPH990023682170205171/NLI'
    }
  },
  1945:{
    name:'Jerusalem, the Old City · revised 1945',line:'Survey of Palestine · 1945–46 · NLI',
    credit:'Survey of Palestine · Eran Laor Cartographic Collection, National Library of Israel · Public domain',
    accuracy:'Eight landmarks differ by 5.6 m RMS. The smaller 0.40 m error measured at 55 grid crossings describes the printed grid only.',
    source:'https://www.nli.org.il/en/maps/NNL_ALEPH990023669910205171//NLI',
    environs:{
      name:'Jerusalem and environs · 1945–46',
      accuracy:'The four outer sheets date from 1945 and 1946. Two are April 1949 reprints. Twelve present-day features differ by 11.7 m RMS. The printed grid error is 0.87 m.',
      source:'https://commons.wikimedia.org/wiki/Category:Survey_of_Palestine_maps_of_Jerusalem_1:10,000'
    }
  },
  1980:{
    name:'Jerusalem and vicinity · July 1980',line:'CIA · 1980 · Library of Congress',
    overview:10000,
    credit:'US Central Intelligence Agency · Library of Congress, Geography and Map Division · Public domain in the US',
    accuracy:'Regional overview. Fourteen check points differ by 44 m RMS and up to 118 m. Roads are simplified. The historic lines, some disputed, reflect the publisher’s view in 1980.',
    source:'https://www.loc.gov/item/2002623116/'
  }
}

export function passage(p:Period):Entry{
  const stops=p.landmarks.map(a=>{
    const [x,,z]=project(a.lon,a.lat)
    return {x,z,id:a.id,alias:a.name.split(' · ').slice(1).join(' · '),owner:p.id,area:p.name,name:a.id==='iron-summit'?'Possible summit sanctuary':a.name.split(' · ')[0],note:a.note,yaw:a.yaw,
      range:a.range*(a.id==='byzantine-platform'?.37:1.16),pitch:.56,lift:a.id==='byzantine-platform'?2:Math.min(19,a.range*.12),
      ...(a.id==='clocktower-montefiore'?{range:54,lift:6}:{}),
      ...(a.id==='clocktower-jaffa'?{range:71,yaw:-1.84,lift:12,pitch:.41}:{})}
  })
  // Keep all builder functions, route arrays and architectural geometry
  // on the worker. Send only what the timeline, search and notes display.
  const {id,year,name,changes,summary,evidence}=p
  return {id,year,name,changes,summary,evidence,period:true,stops,plate:archive[year]}
}

export function catalogue(places:Destination[],periods:(Period|Entry)[]):Entry[]{
  const list=periods.map(p=>'landmarks' in p?passage(p):p)
  for(const [year,plate] of Object.entries(archive)){
    if(list.some(item=>item.year===+year))continue
    list.push({year:+year,plate,id:'atlas'+year,name:year==='1865'?'The Wilson survey':year==='1945'?'The Old City survey':plate.name,
      summary:plate.name,changes:[],evidence:plate.accuracy,stops:[],paperOnly:true})
  }
  list.push({
    year:contemporary,id:'modern',name:'Present-day Jerusalem',
    summary:'Limestone roofs fill the Old City. Beyond Jaffa Gate, the pedestrian avenue at Mamilla links the walled city with western Jerusalem.',
    changes:[
      'Find the clockless roof of Jaffa Gate beside the opening in the wall.',
      'Look for the white dome of the rebuilt Hurva Synagogue near the Cardo.',
      'Trace the open plaza west of the raised eastern precinct.'
    ],
    evidence:'The December 2026 map supplies building outlines and streets. Most heights and façades are estimates. Selected landmarks have individual models. The satellite mosaic combines observations taken at different times.',
    stops:places
  })
  return list.sort((a,b)=>a.year-b.year)
}

export function frameFor(entry:Entry,map=false):Frame{
  return {year:entry.year,map:!!(entry.paperOnly||entry.plate&&map)}
}
export const sameFrame=(a:Frame,b:Frame)=>a.year===b.year&&a.map===b.map
export function readQuery(params:URLSearchParams,list:Entry[]):Reading{
  const find=(name:string)=>list.find(entry=>entry.year===Number(params.get(name)))
  const first=find('year')??list.at(-1)!
  const a=frameFor(first,params.get('map')==='1'||params.get('map')===String(first.year))
  const other=find('compare')
  const b=other?frameFor(other,params.get('compareMap')==='1'):undefined
  if(!b||sameFrame(a,b))return {left:a,active:0}
  return {left:a,right:b,active:params.get('side')==='right'?1:0}
}

export function writeQuery(read:Reading){
  const q=new URLSearchParams({site:'jerusalem',year:String(read.left.year)})
  if(read.left.map)q.set('map','1')
  if(read.right){
    q.set('compare',String(read.right.year))
    if(read.right.map)q.set('compareMap','1')
    if(read.active)q.set('side','right')
  }
  return q
}

export function primary(r:Reading){return r.right&&r.active?r.right:r.left}
export function match(list:Entry[],f:Frame){return list.find(item=>item.year===f.year)!}
export function choose(r:Reading,next:Frame):Reading{
  if(!r.right)return {left:next,active:0}
  if(r.active===0){
    if(sameFrame(next,r.right))return {...r,active:1}
    return {...r,left:next}
  }
  if(sameFrame(next,r.left))return {...r,active:0}
  return {...r,right:next}
}
export function compare(r:Reading,list:Entry[]):Reading{
  if(r.right)return {left:primary(r),active:0}
  const today=list.at(-1)!
  if(r.left.year===today.year){
    const sample=list.find(s=>s.year===1912)??list.find(s=>s.year===1865)??list[0]
    return {left:frameFor(sample),right:r.left,active:0}
  }
  return {left:r.left,right:frameFor(today),active:0}
}
