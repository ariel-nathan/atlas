/** Historical numbering. The map uses signed years without a year zero.
 * For example, the year before 1 CE is -1 and displays as 1 BCE. */
export function validYear(year:number){
  return Number.isSafeInteger(year)&&year!==0&&Math.abs(year)<=999999
}

export function formatYear(year:number){
  if(!validYear(year))throw new RangeError('Invalid historical year')
  return year<0?Math.abs(year)+' BCE':year<1000?year+' CE':String(year)
}

export function yearFrom(date:string){
  const match=/^(-?\d{4,6})-\d\d-\d\d$/.exec(date)
  if(!match||!validYear(Number(match[1])))throw new RangeError('Invalid historical year')
  return Number(match[1])
}
