/** Label rows on an evenly indexed timeline. Every date retains its exact
 * hit area, including when the viewport is too small to print every year.
 * The current year, its comparison, and both ends get first choice. */
export function timelineLayout(n:number,width:number,active:number,paired:number){
  const gap=width/Math.max(n-1,1)
  const stacked=gap<41
  const compact=gap<60
  const interval=width<430?31:41
  const labels=new Array<number>(n).fill(-1)
  const slots=[[] as number[],[] as number[]]
  const admit=(i:number)=>{
    if(i<0||i>=n||labels[i]>=0)return
    for(let trial=0;trial<(stacked?2:1);trial++){
      const row=stacked?(i+trial)%2:0
      if(slots[row].some(j=>Math.abs(i-j)*gap<interval))continue
      slots[row].push(i)
      labels[i]=row
      break
    }
  }
  for(const i of [active,paired,0,n-1])admit(i)
  for(let i=1;i<n-1;i++)admit(i)
  return {compact,stacked,tiny:gap<13,labels}
}
