import type {Settlement} from '../simulation.ts'
import {firstDay,quarterEnd,startMinute} from './history.ts'

export const archiveStride=1
export const firstTime=firstDay*1440+startMinute
export const lastTime=quarterEnd*1440+1439
export const instant=(t:Settlement)=>t.day*1440+t.minutes
export const safeTime=(minute:number)=>Math.max(firstTime,Math.min(lastTime,Math.round(minute)))
export const anchor=(minute:number)=>firstTime+Math.floor((safeTime(minute)-firstTime)/(archiveStride*1440))*archiveStride*1440
export const archiveName=(minute:number)=>'day-'+String(Math.floor(minute/1440)-firstDay+1).padStart(2,'0')+'.bin'
// Unobserved, long-range travel uses a coarser decision clock. Each person
// still consumes food, walks, chooses work, maintains kin and receives pay.
// The final short interval is resolved in smaller steps to retain street motion.
export function replay(t:Settlement,target:number){
  const end=safeTime(target)
  if(instant(t)>end)throw Error('A later checkpoint cannot reconstruct an earlier date')
  while(end-instant(t)>=90)t.step(90)
  while(end-instant(t)>1e-5)t.step(Math.min(5,end-instant(t)))
}
