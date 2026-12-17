import type {Point} from '../../types.ts'

export function shift([x,z]:Point,a:number,u:number,v:number):Point {
  return [x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)]
}
export function rect(p:Point,w:number,d:number,a=0):Point[] {
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>shift(p,a,i*w/2,j*d/2))
}

export const rock:Point=[407,-113], azimuth=.154
export function court(x:number,z:number) {return shift(rock,azimuth,x,z)}
export const plate:Point[]=[[-123,-212],[196,-220],[177,242],[-104,242],[-104,-150]]
export const sanctuary=plate.map(([x,z])=>court(x,z))
export const deck:Point[]=[[-64,-107],[94,-98],[72,63],[-53,63]]
export const low=.31, upper=5.12
export const hall=court(0,205)
export const portal=court(-104,65), mercy=court(179.24,-76.56)
export const rotunda:Point=[-137,-166], angle=.122
export const byTomb=(x:number,z:number)=>shift(rotunda,angle,x,z)
export const north:Point=[-53,-516], fork:Point=[-34,-456], northYaw=.41
export const west:Point=[-316,32], westYaw=.035
export const east:Point=[555,-424], zion:Point=[-150,451], south:Point=[267,244]
export const market:Point=[9,-51], shopYaw=.086
export const john:Point=[-127,-4], bethesda:Point=[470,-486]
export const mary:Point=[793,-340], absalom:Point=[741,-24], zechariah:Point=[752,44]
export const siloam:Point=[339,685], margin:Point=[314,679], sion:Point=[-187,551]
// Approximate center between the long side walls of the surviving core.
// The dome in hills.ts stands three metres east of the court center.
export const cross:Point=[-2156,547], crossYaw=0
export const bethany:Point=[2410,590]
export const ascent:Point=[1331,-211], kathisma:Point=[-1724,4192]
export const pool:Point=[-190,-23]
export const mamilla:Point[]=[[-1030,-144],[-934,-139.5],[-934,-73.5],[-1030,-83]]
