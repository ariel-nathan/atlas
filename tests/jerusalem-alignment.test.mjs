import assert from 'node:assert/strict'
import test from 'node:test'
import {audit, controls, ground} from '../tools/jerusalem-alignment.mjs'

const gate = controls.find(c => c.district === 'jaffa')
const [x,z] = ground(gate.lon,gate.lat)
const rectangle = (l,b,r,t) => [[x+l,z+b],[x+r,z+b],[x+r,z+t],[x+l,z+t]]
const box = m => m.box(0,2.5,0,8,5,6,0)
const district = (build=box, changes={}, c=gate) => ({
  id:c.district, landmarks:[{id:c.id,lon:c.lon,lat:c.lat,clear:0,build,...changes}],
})

test('independent tangent metres agree with PROJ positions, east and south positive', () => {
  const origin = ground(35.231,31.777)
  assert.ok(Math.hypot(...origin) < 1e-8)
  assert.ok(Math.hypot(x+327.443,z-41.226) < .002)
  const [east,south] = ground(35.2397659,31.7793052)
  assert.ok(Math.hypot(east-830.397,south+255.668) < .01)
  assert.throws(() => ground(NaN,31), RangeError)
  assert.throws(() => ground(35,91), RangeError)
})

test('nine distinct controls use the surveyed wall or passage direction', () => {
  const bearings = {sepulchre:175.5,souk:84.2,hurva:91.8,james:272.5,jaffa:316.5,
    damascus:318.5,zion:269.1,kidron:261.5,dome:171.1}
  assert.deepEqual(controls.map(c => c.district), Object.keys(bearings))
  assert.equal(new Set(controls.map(c => c.way)).size,9)
  const fixtures = controls.map(c => {
    assert.ok(Math.abs(c.bearing-bearings[c.district]) < .06)
    // A rectangular mass with the chosen elevation on the control line.
    const [px,pz] = ground(c.lon,c.lat), [nx,nz] = c.normal
    const depth = c.depth ?? 6
    const offset = c.depth === null ? 0 : depth/2
    return district(m => {
      m.box(c.midpoint[0]-px-offset*nx,6,c.midpoint[1]-pz-offset*nz,
        c.width,12,depth,0,Math.atan2(nx,nz))
      // A broad plaza and a low parapet must not inflate upper spans.
      m.box(0,0,0,180,.3,170,0)
      m.box(0,1,0,130,2.1,130,0)
    }, {yaw:1.1}, c)
  })
  const {sites,clearance} = audit(fixtures)
  assert.equal(clearance,undefined)
  assert.equal(sites.length,9)
  for (const [i,site] of sites.entries()) {
    assert.deepEqual(site.warnings,[],site.id)
    assert.equal(site.wallErrorDeg,0)
    assert.equal(site.distanceM,0)
    assert.equal(site.wallGapM, controls[i].depth === null ? 3 : 0)
    assert.equal(site.widthM,controls[i].width)
    assert.ok(site.hullWidthM > site.widthM)
  }
})

test('camera yaw is independent of footprint scale, position and wall normals', () => {
  const yaw = Math.atan2(...gate.normal)
  const wall = m => m.box(0,3,0,10,6,10,0,yaw+.5)
  const a = audit([district(wall,{yaw})]).sites[0]
  const b = audit([district(wall,{yaw:yaw+2})]).sites[0]
  assert.deepEqual(a,b)
  assert.ok(a.warnings.includes('orientation'))
  assert.ok(Math.abs(a.wallErrorDeg - .5*180/Math.PI) < .01)
  const moved = audit([district(m => m.box(0,3,0,2,6,2,0), {lon:gate.lon+.001})]).sites[0]
  assert.deepEqual(moved.warnings,['anchor','span','no wall sample'])
  assert.ok(moved.eastM > 94 && moved.eastM < 95)
  assert.equal(moved.wallErrorDeg,null)
})

test('invalid registrations and missing upper geometry cannot masquerade as zero deviation', () => {
  assert.throws(() => audit([{id:gate.district,landmarks:[]}]), /control match/)
  assert.throws(() => audit([district(box,{clear:-1})]), /clearance/)
  assert.throws(() => audit([district(m => m.box(0,0,0,12,.5,12,0))]), /upper footprint/)
  assert.throws(() => audit([district(m => m.box(0,NaN,0,1,2,3,0))]), /vertex/)
})

test('a surviving partial overlap is measured against the mapped area, not the model area', () => {
  const buildings = [
    {id:1,points:rectangle(2,-1,7,1)}, // 4 m² overlap of 10 m²
    {id:2,points:rectangle(2.5,-1,7.5,1)}, // exactly 30% is below the alert
    {id:3,points:rectangle(3,-1,4,1)}, // centroid within hull
    {id:4,points:rectangle(50,50,65,65)},
  ]
  const {clearance:c} = audit([district()],buildings)
  assert.equal(c.examined,3)
  assert.equal(c.removed,1)
  assert.deepEqual(c.survivingOverlap.map(r => r.id),[1])
  assert.deepEqual(c.overlaps.map(r => r.overlapM2),[4,3,2])
  assert.deepEqual(c.overlaps.map(r => r.percent),[40,30,100])
  assert.deepEqual(c.overlaps[2].reasons,[[gate.id,'hull']])
})

test('radius and empty hull space can each clear a neighboring footprint without touching it', () => {
  const buildings = [{id:1,points:rectangle(5,-1,6,1)}]
  const {clearance:a} = audit([district(box,{clear:6})],buildings)
  assert.equal(a.clearedWithoutOverlap[0].centroidMinusClearM,-.5)
  assert.deepEqual(a.clearedWithoutOverlap[0].reasons,[[gate.id,'radius']])
  const split = m => {
    m.box(-7,2,0,2,4,4,0)
    m.box(7,2,0,2,4,4,0)
    m.box(0,.5,0,18,1,8,0)
  }
  const {clearance:b} = audit([district(split)],buildings)
  assert.deepEqual(b.clearedWithoutOverlap[0].reasons,[[gate.id,'hull']])
})

test('courtyards affect area, anchor containment and roof overlap in both windings', () => {
  const points = rectangle(-8,-5,20,5)
  const hole = rectangle(-5,-4,5,4)
  const {clearance:c} = audit([district()],[
    {id:-1,points},
    {id:-2,points,holes:[hole]},
    {id:-3,points,holes:[[...hole].reverse()]},
    {id:-4,points,holes:[rectangle(-2,-1,2,1)]},
  ])
  assert.equal(c.removed,1)
  assert.deepEqual(c.overlaps.map(r => r.id),[-1,-4])
  assert.deepEqual(c.overlaps.map(r => r.areaM2),[280,272])
  assert.deepEqual(c.overlaps.map(r => r.overlapM2),[48,40])
  assert.deepEqual(c.overlaps[0].reasons,[[gate.id,'encloses anchor']])
})

test('a sloping roof crossing the cutoff is clipped and overlapping landmarks count once', () => {
  const ramp = m => {
    m.quad([-4,1,-2],[-4,1,2],[4,3,2],[4,3,-2],0)
    m.box(-9,2,0,1,4,1,0)
  }
  const item = district(ramp)
  item.landmarks.push({...item.landmarks[0],id:'other'})
  const {clearance:c} = audit([item],[{id:5,points:rectangle(-4,-2,4,2)}])
  assert.equal(c.overlaps[0].overlapM2,16)
  assert.equal(c.overlaps[0].percent,50)
})

test('named polygon comparison checks holes, distant pieces and absent map references', () => {
  const control = controls.find(c => c.district === 'kidron')
  const fixture = district(box, {lon:gate.lon,lat:gate.lat}, control)
  const {clearance:c} = audit([fixture],[
    {id:control.way,points:rectangle(-8,-6,8,6)},
    {id:control.way,points:rectangle(-8,-6,8,6),holes:[rectangle(-5,-3,5,3)]},
    {id:control.way,points:rectangle(30,-4,42,4)},
  ])
  assert.deepEqual(c.controls.map(row => row.marginM), [6,-3,-30])
  assert.equal(c.controls[2].proposedRemoval,false)
  assert.deepEqual(c.withoutPolygon,[])
  assert.deepEqual(audit([fixture],[]).clearance.withoutPolygon,[control.id])
})

test('slopes reaching beyond the elevated hull still enter the clearance comparison', () => {
  const item = district(m => {
    m.box(0,3,0,2,4,2,0)
    m.quad([0,4,-2],[0,4,2],[28,1,2],[28,1,-2],0)
  })
  const buildings = [{id:9,points:rectangle(8,-1,12,1)}]
  for (const fine of [false,true]) {
    const {clearance:c} = audit([item],buildings,{fine})
    assert.equal(c.stepM, fine ? .125 : .5)
    assert.equal(c.survivingOverlap[0].percent,100)
  }
})

test('a surviving large neighboring block can hide a court below the percentage threshold', () => {
  const court = district(m => m.box(0,2.5,0,40,5,40,0))
  const {clearance:c} = audit([court],[{id:10,points:rectangle(10,-10,60,10)}])
  assert.deepEqual(c.survivingOverlap,[])
  assert.equal(c.largePartial[0].overlapM2,200)
  assert.equal(c.largePartial[0].percent,20)
})
