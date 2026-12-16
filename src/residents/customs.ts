/** Identify a local gathering place and action from the regional story. */
export type Gathering = { action:string; venue:string; memory:string; meal?:boolean }

export function gathering(story:string):Gathering {
  if(/stamp their loaves/.test(story))
    return {action:'Stamping the family loaf',venue:'mill',memory:'Baked a loaf with the family seal',meal:true}
  if(/bread|loaf|oven|bake|flatbread/i.test(story))
    return {action:'Baking with neighbors',venue:'mill',memory:'Shared a baking day with neighbors',meal:true}
  if(/food|meal|cook|breakfast|feast|porridge|salmon|drink|taste|tea /i.test(story))
    return {action:'Sharing a meal',venue:'market',memory:'Shared a neighborhood meal',meal:true}
  if(/songs?|music|melody|verse|chimes?|poem|plays|performances?/i.test(story))
    return {action:'Listening to local performers',venue:'hall',memory:'Joined a community performance'}
  if(/reading|stories|records?|calendar|letters|map|tale|book|atlas|drawing|news|history|films/i.test(story))
    return {action:'Sharing stories with neighbors',venue:'hall',memory:'Exchanged stories at a gathering'}
  if(/weav|wool|cloth|felt|sash|braid|silk|ribbon|knots|flax|pattern|sew/i.test(story))
    return {action:'Weaving with neighbors',venue:'workshop',memory:'Joined the neighborhood craft circle'}
  if(/carv|clay|stone|pots?|stamped|shells?|copper|cast |glass|mosaic|mural|wood|paint|lantern|lamp/i.test(story))
    return {action:'Making a family decoration',venue:'workshop',memory:'Made a decoration with local artisans'}
  if(/seed|harvest|plant|garden|crops?|pasture|farm|tar[o]|grain|sowing/i.test(story))
    return {action:'Helping neighboring growers',venue:'granary',memory:'Joined a gathering of local growers'}
  if(/boat|river|water|crews?|canal|ice |flood|voyage/i.test(story))
    return {action:'Gathering at the river',venue:'dock',memory:'Joined a gathering on the riverbank'}
  return {action:'Gathering with neighbors',venue:'market',memory:'Took part in a local custom'}
}
