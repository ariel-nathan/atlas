import type {EconomyState,TradePartner} from '../economy.ts'
import {baseValue} from '../economy/catalog.ts'

// One simulated stock flow, in internal load and ration units. These are
// deliberately separate from the payments and quantities in the manuscript.
export type WorksAccount={
  opening:number;funds:number;payroll:number;supplies:number;freight:number
  calls:number;from:Record<string,number>;arrived:number
  rough:number;dressed:number;used:number;timber:number
  hours:number;firstDelivery?:{day:number;hour:number;name:string}
  lastDelivery?:{day:number;hour:number;name:string;quantity:number}
}
export function openWorks():WorksAccount{
  const opening=85000
  return {opening,funds:opening,payroll:0,supplies:0,freight:0,calls:0,from:{},arrived:0,rough:0,dressed:0,used:0,timber:0,hours:0}
}

const {min,max}=Math
const workSites=new Set(['stone','lodge','port','yard','virtues','garden','hall'])
export const royalTask=(trade:string,site?:string)=>trade==='Miner'||(trade==='Builder'&&site&&workSites.has(site))
export function supplyStone(s:EconomyState,route:TradePartner,capacity:number,factor:number){
  const works=s.works!
  // A shared river schedule pauses during storms and while a route is blocked.
  // Order to a finite yard capacity. Unused dressed stock also occupies space.
  const vacant=230-works.rough-works.dressed
  if(vacant<26||works.funds<=0)return
  const cost=baseValue.stone*(1+factor+route.distance*.002)
  const quantity=min(vacant,capacity*.37,works.funds/cost)
  if(quantity<1)return
  works.calls++
  works.from[route.name]=(works.from[route.name]??0)+quantity
  works.arrived+=quantity
  works.rough+=quantity
  works.funds-=quantity*cost
  works.freight+=quantity*cost
  const {day,hour}=s
  works.firstDelivery??={day,hour,name:route.name}
  works.lastDelivery={day,hour,name:route.name,quantity}
  s.events.push('Stone from '+route.name+' delivered at the Petit-Fort')
}

// Called only when a resident actually performs a work task. Pay is credited
// to that resident. Purchased supplies leave town stock and replenish its till.
export function paidWorks(s:EconomyState,job:string,site:string|undefined,minutes:number,effort:number,pay:number){
  const works=s.works!
  if(works.funds<=0)return 0
  const dress=job==='Miner'||site==='stone'||site==='lodge'||site==='port'
  const timber=site==='yard'||site==='virtues'
  const input=dress?works.rough:works.dressed
  const rate=dress?.0069:timber?.0018:.0084
  const wood=dress?.00008:timber?.0067:.0014
  const tools=dress?.00023:.00009
  const unitCost=wood*s.prices.wood+tools*s.prices.tools
  const completed=min(effort,input/rate,s.stock.wood/wood,s.stock.tools/tools,works.funds/unitCost)
  const consumed=rate*completed
  if(dress){
    works.rough=max(0,works.rough-consumed)
    works.dressed+=consumed
  }else{
    works.dressed=max(0,works.dressed-consumed)
    works.used+=consumed
  }
  const amount=wood*completed
  works.timber+=amount
  s.stock.wood=max(0,s.stock.wood-amount)
  s.stock.tools=max(0,s.stock.tools-tools*completed)
  works.hours+=minutes/60
  const purchase=unitCost*completed
  works.supplies+=purchase
  works.funds=max(0,works.funds-purchase)
  s.treasury+=purchase
  // A smaller payment for setup, moving materials and waiting on supplies.
  const wage=min(works.funds,pay*(.26+.74*completed/max(.00001,effort)))
  works.payroll+=wage
  works.funds-=wage
  return wage
}