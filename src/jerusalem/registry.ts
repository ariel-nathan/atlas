import {validYear} from './chronology.ts'
import type {Period} from './period'

const authors=import.meta.glob<Period>('./periods/*.ts',{eager:true,import:'default'})
export const periods=Object.values(authors).sort((a,b)=>a.year-b.year)
const years=new Set<number>()
for(const era of periods){
  if(!validYear(era.year)||era.year>=2026||years.has(era.year))throw Error('Duplicate or invalid Jerusalem date '+era.year)
  years.add(era.year)
}
